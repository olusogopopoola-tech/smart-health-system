import { useState, useRef, useEffect } from 'react';
import { useWeb3 } from '@/contexts/Web3Context';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Loader2, Mic, Volume2, CheckCircle, AlertCircle, Shield, BookOpen } from 'lucide-react';
import { toast } from 'sonner';

interface ConsentWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onConsentComplete?: (consent: any) => void;
}

type WizardStep = 'welcome' | 'consent-explanation' | 'professional-verification' | 'privacy-score' | 'confirmation';

export function ConsentWizard({ isOpen, onClose, onConsentComplete }: ConsentWizardProps) {
  const { account } = useWeb3();
  const [currentStep, setCurrentStep] = useState<WizardStep>('welcome');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [consentData, setConsentData] = useState({
    researchConsent: false,
    dataSharing: false,
    professionalVerification: true,
    privacyScore: 0,
  });

  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onstart = () => setIsListening(true);
        recognitionRef.current.onend = () => setIsListening(false);
        recognitionRef.current.onresult = (event: any) => {
          let interim = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              setTranscript(transcript);
              handleVoiceCommand(transcript);
            } else {
              interim += transcript;
            }
          }
        };
      }
    }
  }, []);

  // Text-to-speech function
  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      synthRef.current = new SpeechSynthesisUtterance(text);
      synthRef.current.rate = 0.9;
      synthRef.current.pitch = 1;
      setIsSpeaking(true);
      synthRef.current.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(synthRef.current);
    }
  };

  // Handle voice commands
  const handleVoiceCommand = (command: string) => {
    const lowerCommand = command.toLowerCase();

    if (lowerCommand.includes('yes') || lowerCommand.includes('agree') || lowerCommand.includes('okay')) {
      handleYesResponse();
    } else if (lowerCommand.includes('no') || lowerCommand.includes('disagree')) {
      handleNoResponse();
    } else if (lowerCommand.includes('next') || lowerCommand.includes('continue')) {
      handleNext();
    } else if (lowerCommand.includes('back') || lowerCommand.includes('previous')) {
      handleBack();
    }
  };

  // Start listening
  const startListening = () => {
    if (recognitionRef.current) {
      setTranscript('');
      recognitionRef.current.start();
    }
  };

  // Handle yes response
  const handleYesResponse = () => {
    if (currentStep === 'consent-explanation') {
      setConsentData({ ...consentData, researchConsent: true });
      speak('Great! You have agreed to participate in research. Let me guide you through professional verification next.');
      setTimeout(() => setCurrentStep('professional-verification'), 2000);
    } else if (currentStep === 'professional-verification') {
      setConsentData({ ...consentData, professionalVerification: true });
      speak('Excellent. Professional verification is enabled. Now let us discuss your privacy score.');
      setTimeout(() => setCurrentStep('privacy-score'), 2000);
    }
  };

  // Handle no response
  const handleNoResponse = () => {
    if (currentStep === 'consent-explanation') {
      setConsentData({ ...consentData, researchConsent: false });
      speak('Understood. You have declined research participation. You can still proceed with basic health monitoring.');
      setTimeout(() => setCurrentStep('privacy-score'), 2000);
    } else if (currentStep === 'professional-verification') {
      setConsentData({ ...consentData, professionalVerification: false });
      speak('Noted. Professional verification is disabled. You will need to manually verify healthcare professionals.');
      setTimeout(() => setCurrentStep('privacy-score'), 2000);
    }
  };

  // Navigate to next step
  const handleNext = () => {
    const steps: WizardStep[] = ['welcome', 'consent-explanation', 'professional-verification', 'privacy-score', 'confirmation'];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex < steps.length - 1) {
      setCurrentStep(steps[currentIndex + 1]);
      announceStep(steps[currentIndex + 1]);
    }
  };

  // Navigate to previous step
  const handleBack = () => {
    const steps: WizardStep[] = ['welcome', 'consent-explanation', 'professional-verification', 'privacy-score', 'confirmation'];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1]);
      announceStep(steps[currentIndex - 1]);
    }
  };

  // Announce current step
  const announceStep = (step: WizardStep) => {
    const announcements: Record<WizardStep, string> = {
      'welcome': 'Welcome to the Consent Wizard. I will guide you through understanding your health data sharing options.',
      'consent-explanation': 'Let me explain research data sharing. Your health data can help advance medical research. Would you like to participate?',
      'professional-verification': 'Professional verification helps ensure you only share data with qualified healthcare experts. Should I enable this protection?',
      'privacy-score': 'Your privacy score reflects how protected your data is. Let us review your privacy settings.',
      'confirmation': 'Your consent preferences have been set. Let me confirm your choices.',
    };
    speak(announcements[step]);
  };

  // Update privacy score
  const updatePrivacyScore = (value: number) => {
    setConsentData({ ...consentData, privacyScore: Math.min(100, Math.max(0, value)) });
  };

  // Complete consent
  const completeConsent = () => {
    if (onConsentComplete) {
      onConsentComplete(consentData);
    }
    toast.success('Your consent preferences have been saved');
    onClose();
  };

  // Render step content
  const renderStepContent = () => {
    switch (currentStep) {
      case 'welcome':
        return (
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-3">
                <Shield className="w-5 h-5 text-blue-600" />
                Welcome to Consent Wizard
              </h3>
              <p className="text-gray-700 mb-4">
                This AI-guided wizard will help you understand and manage your health data sharing preferences. 
                You are being monitored by sensors in your room, and we want to ensure you have full control over how your data is used.
              </p>
              <p className="text-sm text-gray-600">
                You can use voice commands like "yes", "no", "next", or "back" to navigate through the wizard.
              </p>
            </div>
            <Button onClick={handleNext} className="w-full bg-blue-600 hover:bg-blue-700">
              Start Wizard
            </Button>
          </div>
        );

      case 'consent-explanation':
        return (
          <div className="space-y-4">
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Research Data Sharing</h3>
              <p className="text-gray-700 mb-4">
                Your health data from room sensors can help advance medical research and improve patient care. 
                Researchers can use anonymized data to study health patterns and develop better treatments.
              </p>
              <div className="bg-white rounded p-3 mb-3">
                <p className="text-sm font-medium text-gray-900">Benefits:</p>
                <ul className="text-sm text-gray-600 mt-2 space-y-1">
                  <li>✓ Contribute to medical advancement</li>
                  <li>✓ Help other patients with similar conditions</li>
                  <li>✓ Your data is anonymized and protected</li>
                </ul>
              </div>
              <p className="text-sm text-gray-600 font-medium">Would you like to share your data for research?</p>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={() => {
                  handleYesResponse();
                }}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                Yes, Share Data
              </Button>
              <Button
                onClick={() => {
                  handleNoResponse();
                }}
                variant="outline"
                className="flex-1"
              >
                No, Keep Private
              </Button>
            </div>

            <Button
              onClick={startListening}
              disabled={isListening}
              className="w-full"
              variant="outline"
            >
              {isListening ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Listening...
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 mr-2" />
                  Use Voice
                </>
              )}
            </Button>
          </div>
        );

      case 'professional-verification':
        return (
          <div className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-green-600" />
                Healthcare Professional Verification
              </h3>
              <p className="text-gray-700 mb-4">
                I can help you verify the qualifications of healthcare professionals before you share data with them. 
                This ensures you only trust qualified experts with your sensitive health information.
              </p>
              <div className="bg-white rounded p-3 mb-3">
                <p className="text-sm font-medium text-gray-900">What I can verify:</p>
                <ul className="text-sm text-gray-600 mt-2 space-y-1">
                  <li>✓ Medical license and credentials</li>
                  <li>✓ Specialization and experience</li>
                  <li>✓ Professional background</li>
                  <li>✓ Verification status on blockchain</li>
                </ul>
              </div>
              <p className="text-sm text-gray-600 font-medium">Should I verify professionals before they access your data?</p>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={() => {
                  handleYesResponse();
                }}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                Yes, Verify Professionals
              </Button>
              <Button
                onClick={() => {
                  handleNoResponse();
                }}
                variant="outline"
                className="flex-1"
              >
                No, Skip Verification
              </Button>
            </div>

            <Button
              onClick={startListening}
              disabled={isListening}
              className="w-full"
              variant="outline"
            >
              {isListening ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Listening...
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 mr-2" />
                  Use Voice
                </>
              )}
            </Button>
          </div>
        );

      case 'privacy-score':
        return (
          <div className="space-y-4">
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Privacy Score</h3>
              <p className="text-gray-700 mb-4">
                Your privacy score reflects how well your health data is protected. 
                Higher scores mean stricter privacy controls.
              </p>

              <div className="bg-white rounded p-4 mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-900">Current Privacy Score</span>
                  <span className="text-2xl font-bold text-orange-600">{consentData.privacyScore}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-orange-600 h-2 rounded-full transition-all"
                    style={{ width: `${consentData.privacyScore}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-900">
                  Adjust Privacy Level
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={consentData.privacyScore}
                  onChange={(e) => updatePrivacyScore(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="mt-4 p-3 bg-blue-50 rounded">
                <p className="text-xs text-gray-600">
                  {consentData.privacyScore < 30 && 'Low privacy: Your data is more accessible to researchers and professionals.'}
                  {consentData.privacyScore >= 30 && consentData.privacyScore < 70 && 'Medium privacy: Balanced data sharing with selective access controls.'}
                  {consentData.privacyScore >= 70 && 'High privacy: Strict controls on who can access your data.'}
                </p>
              </div>
            </div>

            <Button
              onClick={handleNext}
              className="w-full bg-orange-600 hover:bg-orange-700"
            >
              Continue to Confirmation
            </Button>
          </div>
        );

      case 'confirmation':
        return (
          <div className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                Confirm Your Preferences
              </h3>

              <div className="space-y-3">
                <Card className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-gray-900">Research Data Sharing</p>
                      <p className="text-sm text-gray-600">Share data with medical researchers</p>
                    </div>
                    <span className={consentData.researchConsent ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>
                      {consentData.researchConsent ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                </Card>

                <Card className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-gray-900">Professional Verification</p>
                      <p className="text-sm text-gray-600">Verify healthcare professionals</p>
                    </div>
                    <span className={consentData.professionalVerification ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>
                      {consentData.professionalVerification ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                </Card>

                <Card className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-gray-900">Privacy Score</p>
                      <p className="text-sm text-gray-600">Data protection level</p>
                    </div>
                    <span className="text-lg font-bold text-orange-600">{consentData.privacyScore}%</span>
                  </div>
                </Card>
              </div>

              <p className="text-sm text-gray-600 mt-4">
                You can change these settings anytime from your privacy settings page.
              </p>
            </div>

            <Button
              onClick={completeConsent}
              className="w-full bg-green-600 hover:bg-green-700"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Complete Consent Setup
            </Button>

            <Button
              onClick={handleBack}
              variant="outline"
              className="w-full"
            >
              Back to Review
            </Button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>AI Consent Wizard</DialogTitle>
          <DialogDescription>
            Guided consent management with voice assistance
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {isSpeaking && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-blue-600 animate-pulse" />
              <span className="text-sm text-gray-700">AI is speaking...</span>
            </div>
          )}

          {transcript && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
              <p className="text-xs text-gray-600 font-medium mb-1">Your voice input:</p>
              <p className="text-sm text-gray-900">"{transcript}"</p>
            </div>
          )}

          {renderStepContent()}

          <div className="flex gap-2 text-xs text-gray-500">
            <span>💡 Tip: Say "yes", "no", "next", or "back" to navigate</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
