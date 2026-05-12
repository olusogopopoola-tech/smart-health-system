import { useState, useEffect, useCallback, useRef } from 'react';
import { useWeb3 } from '@/contexts/Web3Context';
import { DashboardWrapper } from '@/components/DashboardWrapper';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Loader2, Upload, Plus, Trash2, Shield, Heart, Users, FileText,
  AlertCircle, CheckCircle, Mic, MicOff, Volume2, VolumeX,
  Bot, Send, Sparkles,
} from 'lucide-react';
import { uploadToIPFS, useIPFSHealthCheck } from '@/lib/ipfs';
import * as contractUtils from '@/lib/contractUtils';
import { toast } from 'sonner';
import { ConsentWizard } from '@/components/ConsentWizard';
import { ProfessionalVerificationGuide } from '@/components/ProfessionalVerificationGuide';
import { PrivacyAdvisor } from '@/components/PrivacyAdvisor';

// ─── Speech helpers ───────────────────────────────────────────────────────────

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

function speak(text: string, onEnd?: () => void) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 0.85;
  utter.pitch = 1.0;
  utter.volume = 1;
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find(
    (v) =>
      v.lang.startsWith('en') &&
      (v.name.includes('Samantha') ||
        v.name.includes('Google US') ||
        v.name.includes('Natural') ||
        v.name.includes('Premium'))
  );
  if (preferred) utter.voice = preferred;
  if (onEnd) utter.onend = onEnd;
  window.speechSynthesis.speak(utter);
}

// ─── AI helpers ───────────────────────────────────────────────────────────────

const AI_SYSTEM_PROMPT = `You are "HealthGuide", a warm and patient AI health assistant embedded in a blockchain healthcare platform. You help elderly patients navigate their health data dashboard.

You have access to the following patient information (provided in each message as PATIENT CONTEXT):
- Their wallet address
- Their privacy score (0–100)
- Their RI (research institute) consent status
- Their number of assigned healthcare experts
- Their number of linked family members
- Their pending notifications
- Their IPFS connection status

You can perform the following ACTIONS on the patient's behalf by ending your response with exactly this JSON block:
<ACTION>{"type":"ACTION_TYPE","params":{...}}</ACTION>

Available action types:
- "setConsentToRI"   → params: { consent: true | false }
- "addExpert"        → params: { address: "0x..." }
- "removeExpert"     → params: { address: "0x..." }
- "addFamilyMember"  → params: { address: "0x..." }
- "removeFamilyMember" → params: { address: "0x..." }
- "sendHealthData"   → params: { data: "text or IPFS CID" }
- "none"             → no action needed

Rules:
1. Be warm, clear, and encouraging. Use simple language — the patient may be elderly.
2. Before any irreversible action (removing expert, revoking consent), always ask for confirmation first.
3. If you lack information to act, ask one clear question.
4. Keep responses to 2–4 sentences unless you need to explain something.
5. Always end with exactly ONE <ACTION> block, or none at all.
6. When asked what you can do, explain clearly and simply.`;

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  actionTaken?: string;
}

async function callAI(
  history: { role: 'user' | 'assistant'; content: string }[],
  patientContext: string
): Promise<string> {
  // Inject context into the latest user message
  const messages = history.map((m, i) =>
    i === history.length - 1 && m.role === 'user'
      ? { role: 'user', content: `[PATIENT CONTEXT]\n${patientContext}\n[END CONTEXT]\n\n${m.content}` }
      : m
  );

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: AI_SYSTEM_PROMPT,
      messages,
    }),
  });

  if (!res.ok) {
    const e = await res.json().catch(() => ({}));
    throw new Error((e as any)?.error?.message || 'AI request failed');
  }
  const data = await res.json();
  return data.content?.find((b: any) => b.type === 'text')?.text ?? '';
}

function extractAction(text: string): { clean: string; action: any | null } {
  const m = text.match(/<ACTION>([\s\S]*?)<\/ACTION>/);
  if (!m) return { clean: text, action: null };
  try {
    return { clean: text.replace(/<ACTION>[\s\S]*?<\/ACTION>/, '').trim(), action: JSON.parse(m[1]) };
  } catch {
    return { clean: text.replace(/<ACTION>[\s\S]*?<\/ACTION>/, '').trim(), action: null };
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function PatientDashboard() {
  const { account, contract, isConnected } = useWeb3();

  // ── Existing state ──
  const [loading, setLoading] = useState(false);
  const [ipfsConnected, setIPFSConnected] = useState(false);
  const [privacyScore, setPrivacyScore] = useState(0);
  const [consentToRI, setConsentToRI] = useState(false);
  const [notifications, setNotifications] = useState<string[]>([]);

  const [expertsList, setExpertsList] = useState<string[]>([]);
  const [addExpertAddress, setAddExpertAddress] = useState('');
  const [loadingExperts, setLoadingExperts] = useState(false);

  const [familyMembersList, setFamilyMembersList] = useState<string[]>([]);
  const [addFamilyAddress, setAddFamilyAddress] = useState('');
  const [loadingFamily, setLoadingFamily] = useState(false);

  const [uploadedFiles, setUploadedFiles] = useState<any[]>([]);
  const [uploadingFile, setUploadingFile] = useState(false);

  const [showConsentWizard, setShowConsentWizard] = useState(false);
  const [showProfessionalVerification, setShowProfessionalVerification] = useState(false);
  const [showPrivacyAdvisor, setShowPrivacyAdvisor] = useState(false);

  // ── AI Wizard state ──
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        "Hello! I'm HealthGuide, your personal health assistant. I'm here to help you manage your health dashboard. You can speak to me or type below. Try asking: 'What are my notifications?' or 'Who are my doctors?'",
    },
  ]);
  const [userInput, setUserInput] = useState('');
  const [aiThinking, setAiThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [speechSupported] = useState(
    () => !!(window.SpeechRecognition || window.webkitSpeechRecognition)
  );
  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // ── IPFS health check ──
  const ipfsHealthCheck = useIPFSHealthCheck();
  useEffect(() => {
    if (ipfsHealthCheck?.data?.connected !== undefined) {
      setIPFSConnected(ipfsHealthCheck.data.connected);
      if (!ipfsHealthCheck.data.connected) {
        toast.error('IPFS daemon not connected. Please ensure IPFS is running on your server.');
      }
    }
  }, [ipfsHealthCheck?.data?.connected]);

  // ── Load patient data ──
  const loadPatientData = useCallback(async () => {
    if (!isConnected || !contract || !account) return;
    try {
      setLoading(true);
      const score = await contractUtils.getPrivacyScore(contract, account);
      setPrivacyScore(score);

      // patientConsentToRI getter may or may not be in the deployed ABI
      const consent = await contractUtils.getPatientConsentToRI(contract, account);
      setConsentToRI(consent);

      const notifs = await contractUtils.viewNotifications(contract, account);
      setNotifications(notifs);

      const expertAddrs = await contractUtils.getPatientExpertsList(contract, account);
      setExpertsList(expertAddrs);

      const familyAddrs = await contractUtils.getPatientFamilyMembersList(contract, account);
      setFamilyMembersList(familyAddrs);
    } catch (error: any) {
      console.error('[Patient] Error loading data:', error);
      toast.error('Failed to load patient data');
    } finally {
      setLoading(false);
    }
  }, [isConnected, contract, account]);

  useEffect(() => {
    if (isConnected && contract) loadPatientData();
  }, [isConnected, contract, account, loadPatientData]);

  // Scroll chat to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // ── Voice output ──
  const speakMessage = useCallback(
    (text: string) => {
      if (!voiceEnabled) return;
      setIsSpeaking(true);
      speak(text, () => setIsSpeaking(false));
    },
    [voiceEnabled]
  );

  // Speak greeting once on load
  const greetingSpoken = useRef(false);
  useEffect(() => {
    if (!greetingSpoken.current && voiceEnabled && isConnected) {
      greetingSpoken.current = true;
      setTimeout(() => speakMessage(chatMessages[0].content), 1400);
    }
  }, [isConnected, voiceEnabled, chatMessages, speakMessage]);

  // ── Build context string for AI ──
  const buildContext = useCallback(
    () =>
      [
        `Wallet: ${account}`,
        `Privacy Score: ${privacyScore}/100`,
        `RI Consent: ${consentToRI ? 'ENABLED' : 'DISABLED'}`,
        `Healthcare Experts: ${expertsList.length} assigned`,
        `Family Members: ${familyMembersList.length} linked`,
        `Notifications: ${notifications.length > 0 ? notifications.slice(0, 3).join(' | ') : 'none'}`,
        `IPFS: ${ipfsConnected ? 'connected' : 'disconnected'}`,
      ].join('\n'),
    [account, privacyScore, consentToRI, expertsList, familyMembersList, notifications, ipfsConnected]
  );

  // ── Execute AI action ──
  const executeAction = useCallback(
    async (action: any): Promise<string> => {
      if (!contract || !account) return 'Wallet not connected.';
      try {
        switch (action?.type) {
          case 'setConsentToRI': {
            const c: boolean = action.params.consent;
            await contractUtils.setConsentToRI(contract, account, c);
            setConsentToRI(c);
            return c
              ? 'Done! Your data can now be shared with research institutes.'
              : 'Done! Research consent has been revoked.';
          }
          case 'addExpert': {
            await contractUtils.addHealthcareExpert(contract, account, action.params.address);
            await loadPatientData();
            return 'Done! Healthcare expert added to your profile.';
          }
          case 'removeExpert': {
            await contractUtils.removeHealthcareExpert(contract, account, action.params.address);
            await loadPatientData();
            return 'Done! Healthcare expert removed.';
          }
          case 'addFamilyMember': {
            await contractUtils.addFamilyMember(contract, account, action.params.address);
            await loadPatientData();
            return 'Done! Family member added successfully.';
          }
          case 'removeFamilyMember': {
            await contractUtils.removeFamilyMember(contract, account, action.params.address);
            await loadPatientData();
            return 'Done! Family member removed.';
          }
          case 'sendHealthData': {
            await contractUtils.sendHealthData(contract, account, action.params.data);
            await loadPatientData();
            return 'Done! Your health data has been sent to your doctors.';
          }
          default:
            return '';
        }
      } catch (err: any) {
        return `Sorry, there was a problem: ${err?.message?.slice(0, 120) || 'Unknown error'}.`;
      }
    },
    [contract, account, loadPatientData]
  );

  // ── Send message to AI ──
  const sendToAI = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || aiThinking) return;

      const userMsg: ChatMessage = { role: 'user', content: trimmed };
      const next = [...chatMessages, userMsg];
      setChatMessages(next);
      setUserInput('');
      setAiThinking(true);

      try {
        const raw = await callAI(
          next.map((m) => ({ role: m.role, content: m.content })),
          buildContext()
        );
        const { clean, action } = extractAction(raw);

        let finalText = clean;
        let actionTaken: string | undefined;

        if (action && action.type !== 'none') {
          const result = await executeAction(action);
          if (result) finalText = `${clean}\n\n${result}`;
          actionTaken = action.type;
        }

        const assistantMsg: ChatMessage = { role: 'assistant', content: finalText, actionTaken };
        setChatMessages((prev) => [...prev, assistantMsg]);
        speakMessage(finalText);
      } catch {
        const fallback = 'I had trouble processing that. Could you please try again?';
        setChatMessages((prev) => [...prev, { role: 'assistant', content: fallback }]);
        speakMessage(fallback);
      } finally {
        setAiThinking(false);
      }
    },
    [chatMessages, aiThinking, buildContext, executeAction, speakMessage]
  );

  // ── Voice input ──
  const startListening = useCallback(() => {
    if (!speechSupported) {
      toast.error('Speech recognition is not supported in your browser.');
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onstart = () => setIsListening(true);
    rec.onend = () => setIsListening(false);
    rec.onerror = (e: any) => {
      setIsListening(false);
      if (e.error !== 'no-speech') toast.error('Microphone error: ' + e.error);
    };
    rec.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript;
      setUserInput(transcript);
      sendToAI(transcript);
    };
    recognitionRef.current = rec;
    rec.start();
  }, [speechSupported, sendToAI]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  // ── Existing contract actions ──
  const handleAddExpert = async () => {
    if (!addExpertAddress || !account) { toast.error('Please enter a valid expert address'); return; }
    try {
      setLoadingExperts(true);
      await contract.methods.addHealthcareExpert(addExpertAddress).send({ from: account });
      toast.success('Healthcare expert added successfully');
      setAddExpertAddress('');
      await loadPatientData();
    } catch (e: any) {
      toast.error('Failed to add healthcare expert');
    } finally { setLoadingExperts(false); }
  };

  const handleRemoveExpert = async (addr: string) => {
    if (!account) return;
    try {
      setLoadingExperts(true);
      await contract.methods.removeHealthcareExpert(addr).send({ from: account });
      toast.success('Healthcare expert removed');
      await loadPatientData();
    } catch { toast.error('Failed to remove healthcare expert'); }
    finally { setLoadingExperts(false); }
  };

  const handleAddFamilyMember = async () => {
    if (!addFamilyAddress || !account) { toast.error('Please enter a valid family member address'); return; }
    try {
      setLoadingFamily(true);
      await contract.methods.addFamilyMember(addFamilyAddress).send({ from: account });
      toast.success('Family member added successfully');
      setAddFamilyAddress('');
      await loadPatientData();
    } catch { toast.error('Failed to add family member'); }
    finally { setLoadingFamily(false); }
  };

  const handleRemoveFamilyMember = async (addr: string) => {
    if (!account) return;
    try {
      setLoadingFamily(true);
      await contract.methods.removeFamilyMember(addr).send({ from: account });
      toast.success('Family member removed');
      await loadPatientData();
    } catch { toast.error('Failed to remove family member'); }
    finally { setLoadingFamily(false); }
  };

  const handleUploadHealthData = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !account) { toast.error('Please select a file'); return; }
    try {
      setUploadingFile(true);
      const result = await uploadToIPFS(file);
      await contract.methods.sendHealthData(result.cid).send({ from: account });
      toast.success(`Health data uploaded successfully. CID: ${result.cid}`);
      setUploadedFiles((prev) => [...prev, result]);
      await loadPatientData();
    } catch { toast.error('Failed to upload health data'); }
    finally { setUploadingFile(false); }
  };

  const handleToggleRIConsent = async () => {
    if (!account) return;
    try {
      setLoading(true);
      const next = !consentToRI;
      await contract.methods.setConsentToRI(next).send({ from: account });
      toast.success(`Research Institute consent ${next ? 'granted' : 'revoked'}`);
      setConsentToRI(next);
      await loadPatientData();
    } catch { toast.error('Failed to update consent status'); }
    finally { setLoading(false); }
  };

  if (!isConnected) {
    return (
      <DashboardWrapper>
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Please connect your wallet to access the patient dashboard.</AlertDescription>
        </Alert>
      </DashboardWrapper>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <DashboardWrapper>
      <div className="space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Patient Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage your health data, family members, and healthcare professionals</p>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Privacy Score</p>
                <p className="text-2xl font-bold text-gray-900">{privacyScore}</p>
              </div>
              <Shield className="h-8 w-8 text-blue-500" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Healthcare Experts</p>
                <p className="text-2xl font-bold text-gray-900">{expertsList.length}</p>
              </div>
              <Heart className="h-8 w-8 text-red-500" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Family Members</p>
                <p className="text-2xl font-bold text-gray-900">{familyMembersList.length}</p>
              </div>
              <Users className="h-8 w-8 text-green-500" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">IPFS Status</p>
                <p className={`text-sm font-semibold ${ipfsConnected ? 'text-green-600' : 'text-red-600'}`}>
                  {ipfsConnected ? 'Connected' : 'Disconnected'}
                </p>
              </div>
              {ipfsConnected
                ? <CheckCircle className="h-8 w-8 text-green-500" />
                : <AlertCircle className="h-8 w-8 text-red-500" />}
            </div>
          </Card>
        </div>

        {/* Existing AI dialog launchers */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-4">
            <h3 className="font-semibold text-gray-900 mb-2">Consent Wizard</h3>
            <p className="text-sm text-gray-600 mb-4">Get guided help understanding consent and data sharing</p>
            <Button onClick={() => setShowConsentWizard(true)} className="w-full">Launch Wizard</Button>
          </Card>
          <Card className="p-4">
            <h3 className="font-semibold text-gray-900 mb-2">Professional Verification</h3>
            <p className="text-sm text-gray-600 mb-4">Verify healthcare professional credentials</p>
            <Button onClick={() => setShowProfessionalVerification(true)} className="w-full">Verify Professional</Button>
          </Card>
          <Card className="p-4">
            <h3 className="font-semibold text-gray-900 mb-2">Privacy Advisor</h3>
            <p className="text-sm text-gray-600 mb-4">Get personalized privacy recommendations</p>
            <Button onClick={() => setShowPrivacyAdvisor(true)} className="w-full">Get Advice</Button>
          </Card>
        </div>

        {/* ── Main Tabs — AI Guide is DEFAULT ── */}
        <Tabs defaultValue="ai-guide" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="ai-guide" className="flex items-center gap-1">
              <Sparkles className="h-4 w-4" />
              <span>AI Guide</span>
            </TabsTrigger>
            <TabsTrigger value="health-data">Health Data</TabsTrigger>
            <TabsTrigger value="experts">HC Experts</TabsTrigger>
            <TabsTrigger value="family">Family</TabsTrigger>
            <TabsTrigger value="privacy">Privacy</TabsTrigger>
          </TabsList>

          {/* ══════════════════════════════════════════════════════
              AI GUIDE TAB
          ══════════════════════════════════════════════════════ */}
          <TabsContent value="ai-guide" className="mt-4">
            <Card className="overflow-hidden border-0 shadow-lg">

              {/* Wizard header bar */}
              <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                    <Bot className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-white font-bold text-base leading-tight">HealthGuide AI Assistant</p>
                    <p className="text-indigo-200 text-xs">Speak or type — I'll help you with everything</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setVoiceEnabled((v) => {
                      if (v) window.speechSynthesis?.cancel();
                      return !v;
                    });
                  }}
                  className="text-white hover:text-indigo-200 transition-colors"
                  title={voiceEnabled ? 'Mute voice' : 'Enable voice'}
                >
                  {voiceEnabled
                    ? <Volume2 className="h-5 w-5" />
                    : <VolumeX className="h-5 w-5" />}
                </button>
              </div>

              {/* Chat window */}
              <div className="h-96 overflow-y-auto p-4 space-y-4 bg-gray-50">
                {chatMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                  >
                    {/* Avatar */}
                    <div
                      className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${
                        msg.role === 'assistant'
                          ? 'bg-gradient-to-br from-indigo-500 to-purple-600'
                          : 'bg-gradient-to-br from-green-500 to-emerald-600'
                      }`}
                    >
                      {msg.role === 'assistant' ? <Bot className="h-4 w-4" /> : 'Me'}
                    </div>
                    {/* Bubble */}
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm whitespace-pre-wrap ${
                        msg.role === 'assistant'
                          ? 'bg-white text-gray-800 rounded-tl-sm'
                          : 'bg-indigo-600 text-white rounded-tr-sm'
                      }`}
                    >
                      {msg.content}
                      {msg.actionTaken && (
                        <div className="mt-1.5 flex items-center gap-1 text-xs opacity-60">
                          <CheckCircle className="h-3 w-3" />
                          Action: {msg.actionTaken}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {/* Thinking dots */}
                {aiThinking && (
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                      <Bot className="h-4 w-4 text-white" />
                    </div>
                    <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                      <div className="flex items-center gap-1">
                        {[0, 150, 300].map((delay) => (
                          <div
                            key={delay}
                            className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"
                            style={{ animationDelay: `${delay}ms` }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Input area */}
              <div className="p-4 bg-white border-t space-y-3">

                {/* Big mic button */}
                <div className="flex flex-col items-center gap-2">
                  <button
                    onClick={isListening ? stopListening : startListening}
                    disabled={!speechSupported || aiThinking}
                    className={`w-20 h-20 rounded-full flex items-center justify-center text-white shadow-lg transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed ${
                      isListening
                        ? 'bg-red-500 scale-110 animate-pulse'
                        : 'bg-gradient-to-br from-indigo-500 to-purple-600 hover:scale-105 active:scale-95'
                    }`}
                    aria-label={isListening ? 'Stop listening' : 'Tap to speak'}
                  >
                    {isListening ? <MicOff className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
                  </button>
                  <p className="text-xs text-gray-500 text-center">
                    {isListening
                      ? '🔴 Listening… speak now'
                      : isSpeaking
                      ? '🔊 Speaking…'
                      : speechSupported
                      ? 'Tap the microphone to speak'
                      : 'Voice not supported — please type below'}
                  </p>
                </div>

                {/* Text input */}
                <div className="flex gap-2">
                  <Input
                    className="flex-1 text-base"
                    placeholder="Or type your question here…"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        sendToAI(userInput);
                      }
                    }}
                    disabled={aiThinking}
                  />
                  <Button
                    onClick={() => sendToAI(userInput)}
                    disabled={!userInput.trim() || aiThinking}
                    className="bg-indigo-600 hover:bg-indigo-700"
                  >
                    {aiThinking
                      ? <Loader2 className="h-4 w-4 animate-spin" />
                      : <Send className="h-4 w-4" />}
                  </Button>
                </div>

                {/* Quick-tap prompts */}
                <div className="flex flex-wrap gap-2">
                  {[
                    'What are my notifications?',
                    'What is my privacy score?',
                    'Who are my doctors?',
                    'Enable research consent',
                    'What can you do?',
                  ].map((p) => (
                    <button
                      key={p}
                      onClick={() => sendToAI(p)}
                      disabled={aiThinking}
                      className="text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-full px-3 py-1 transition-colors disabled:opacity-40"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* ══════════════════════════════════════════════════════
              HEALTH DATA TAB  (unchanged from original)
          ══════════════════════════════════════════════════════ */}
          <TabsContent value="health-data" className="space-y-4">
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Upload Health Data</h3>
              <div className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <label className="cursor-pointer">
                    <span className="text-sm font-medium text-blue-600 hover:text-blue-700">Click to upload</span>
                    <input
                      type="file"
                      onChange={handleUploadHealthData}
                      disabled={uploadingFile || !ipfsConnected}
                      className="hidden"
                    />
                  </label>
                  <p className="text-xs text-gray-500 mt-2">or drag and drop</p>
                </div>

                {uploadingFile && (
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm">Uploading to IPFS…</span>
                  </div>
                )}

                {uploadedFiles.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-semibold text-gray-900">Uploaded Files</h4>
                    {uploadedFiles.map((file, idx) => (
                      <Card key={idx} className="p-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900">{file.filename}</p>
                            <p className="text-xs text-gray-600">CID: {file.cid.substring(0, 10)}…</p>
                          </div>
                          <FileText className="h-4 w-4 text-gray-400" />
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </Card>

            {notifications.length > 0 && (
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Notifications</h3>
                <div className="space-y-2">
                  {notifications.map((notif, idx) => (
                    <Alert key={idx}>
                      <AlertDescription>{notif}</AlertDescription>
                    </Alert>
                  ))}
                </div>
              </Card>
            )}
          </TabsContent>

          {/* ══════════════════════════════════════════════════════
              HEALTHCARE EXPERTS TAB  (unchanged from original)
          ══════════════════════════════════════════════════════ */}
          <TabsContent value="experts" className="space-y-4">
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Add Healthcare Expert</h3>
              <div className="flex gap-2">
                <Input
                  placeholder="Expert wallet address"
                  value={addExpertAddress}
                  onChange={(e) => setAddExpertAddress(e.target.value)}
                />
                <Button onClick={handleAddExpert} disabled={loadingExperts}>
                  {loadingExperts ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                  Add
                </Button>
              </div>
            </Card>

            {expertsList.length > 0 && (
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Healthcare Experts</h3>
                <div className="space-y-2">
                  {expertsList.map((expert, idx) => (
                    <Card key={idx} className="p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">Expert {idx + 1}</p>
                          <p className="text-xs text-gray-600 font-mono">{expert}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveExpert(expert)}
                          disabled={loadingExperts}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </Card>
            )}
          </TabsContent>

          {/* ══════════════════════════════════════════════════════
              FAMILY MEMBERS TAB  (unchanged from original)
          ══════════════════════════════════════════════════════ */}
          <TabsContent value="family" className="space-y-4">
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Add Family Member</h3>
              <div className="flex gap-2">
                <Input
                  placeholder="Family member wallet address"
                  value={addFamilyAddress}
                  onChange={(e) => setAddFamilyAddress(e.target.value)}
                />
                <Button onClick={handleAddFamilyMember} disabled={loadingFamily}>
                  {loadingFamily ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                  Add
                </Button>
              </div>
            </Card>

            {familyMembersList.length > 0 && (
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Family Members</h3>
                <div className="space-y-2">
                  {familyMembersList.map((member, idx) => (
                    <Card key={idx} className="p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">Family Member {idx + 1}</p>
                          <p className="text-xs text-gray-600 font-mono">{member}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveFamilyMember(member)}
                          disabled={loadingFamily}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </Card>
            )}
          </TabsContent>

          {/* ══════════════════════════════════════════════════════
              PRIVACY SETTINGS TAB  (unchanged from original)
          ══════════════════════════════════════════════════════ */}
          <TabsContent value="privacy" className="space-y-4">
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Privacy Controls</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">Research Institute Data Sharing</p>
                    <p className="text-sm text-gray-600">Allow research institutes to access your health data</p>
                  </div>
                  <Button
                    onClick={handleToggleRIConsent}
                    disabled={loading}
                    variant={consentToRI ? 'default' : 'outline'}
                  >
                    {loading
                      ? <Loader2 className="h-4 w-4 animate-spin mr-1" />
                      : null}
                    {consentToRI ? 'Revoke' : 'Grant'} Consent
                  </Button>
                </div>

                <Alert>
                  <AlertDescription>
                    Current Privacy Score: <strong>{privacyScore}/100</strong>
                  </AlertDescription>
                </Alert>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* ── Existing AI dialog modals (unchanged) ── */}
      {showConsentWizard && (
        <Dialog open={showConsentWizard} onOpenChange={setShowConsentWizard}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Consent Wizard</DialogTitle>
              <DialogDescription>Get guided help understanding data sharing consent</DialogDescription>
            </DialogHeader>
            <ConsentWizard isOpen={showConsentWizard} onClose={() => setShowConsentWizard(false)} />
          </DialogContent>
        </Dialog>
      )}

      {showProfessionalVerification && (
        <Dialog open={showProfessionalVerification} onOpenChange={setShowProfessionalVerification}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Professional Verification</DialogTitle>
              <DialogDescription>Verify healthcare professional credentials and qualifications</DialogDescription>
            </DialogHeader>
            <ProfessionalVerificationGuide
              isOpen={showProfessionalVerification}
              onClose={() => setShowProfessionalVerification(false)}
            />
          </DialogContent>
        </Dialog>
      )}

      {showPrivacyAdvisor && (
        <Dialog open={showPrivacyAdvisor} onOpenChange={setShowPrivacyAdvisor}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Privacy Advisor</DialogTitle>
              <DialogDescription>Get personalized privacy recommendations</DialogDescription>
            </DialogHeader>
            <PrivacyAdvisor isOpen={showPrivacyAdvisor} onClose={() => setShowPrivacyAdvisor(false)} />
          </DialogContent>
        </Dialog>
      )}
    </DashboardWrapper>
  );
}