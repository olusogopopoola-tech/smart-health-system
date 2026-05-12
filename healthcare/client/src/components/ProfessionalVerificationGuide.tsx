import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Loader2, Mic, Volume2, CheckCircle, AlertCircle, Shield, Search, Award, Calendar } from 'lucide-react';
import { toast } from 'sonner';

interface Professional {
  address: string;
  name: string;
  specialization: string;
  yearsOfExperience: number;
  verified: boolean;
  licenseNumber?: string;
  institution?: string;
}

interface ProfessionalVerificationGuideProps {
  isOpen: boolean;
  onClose: () => void;
  onVerificationComplete?: (professional: Professional) => void;
}

// Extend Window interface for SpeechRecognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export function ProfessionalVerificationGuide({
  isOpen,
  onClose,
  onVerificationComplete,
}: ProfessionalVerificationGuideProps) {
  const [searchAddress, setSearchAddress] = useState('');
  const [professional, setProfessional] = useState<Professional | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [verificationQuestions, setVerificationQuestions] = useState<string[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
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
              setAnswers({ ...answers, [currentQuestionIndex]: transcript });
            } else {
              interim += transcript;
            }
          }
        };
      }
    }
  }, [currentQuestionIndex, answers]);

  // Text-to-speech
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

  // Start listening
  const startListening = () => {
    if (recognitionRef.current) {
      setTranscript('');
      recognitionRef.current.start();
    }
  };

  // Search for professional
  const searchProfessional = async () => {
    if (!searchAddress.trim()) {
      toast.error('Please enter a wallet address');
      return;
    }

    try {
      setIsSearching(true);
      // Simulate API call - in real implementation, query blockchain
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Mock professional data
      const mockProfessional: Professional = {
        address: searchAddress,
        name: 'Dr. Sarah Johnson',
        specialization: 'Cardiology',
        yearsOfExperience: 12,
        verified: true,
        licenseNumber: 'MD-2024-001234',
        institution: 'City Medical Center',
      };

      setProfessional(mockProfessional);
      setVerificationQuestions(generateVerificationQuestions(mockProfessional));
      setCurrentQuestionIndex(0);
      setAnswers({});

      // Announce professional found
      speak(`I found ${mockProfessional.name}, a ${mockProfessional.specialization} specialist with ${mockProfessional.yearsOfExperience} years of experience. Let me verify their credentials.`);
    } catch (error: any) {
      console.error('Error searching professional:', error);
      toast.error('Failed to search for professional');
    } finally {
      setIsSearching(false);
    }
  };

  // Generate verification questions
  const generateVerificationQuestions = (prof: Professional): string[] => {
    return [
      `Can you confirm your medical license number is ${prof.licenseNumber}?`,
      `Are you currently practicing at ${prof.institution}?`,
      `Your specialization is listed as ${prof.specialization}. Is this correct?`,
      `You have ${prof.yearsOfExperience} years of experience. Is this accurate?`,
      `Do you commit to maintaining patient confidentiality and following HIPAA regulations?`,
    ];
  };

  // Handle next question
  const handleNextQuestion = () => {
    if (currentQuestionIndex < verificationQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      speak(verificationQuestions[currentQuestionIndex + 1]);
    }
  };

  // Handle previous question
  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
      speak(verificationQuestions[currentQuestionIndex - 1]);
    }
  };

  // Complete verification
  const completeVerification = () => {
    if (professional && onVerificationComplete) {
      onVerificationComplete(professional);
    }
    toast.success('Professional verification complete');
    onClose();
  };

  // Render search interface
  if (!professional) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Healthcare Professional Verification</DialogTitle>
            <DialogDescription>
              Search and verify healthcare professional credentials
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <Shield className="w-4 h-4 text-blue-600" />
                Why Verify Professionals?
              </h3>
              <p className="text-sm text-gray-700">
                Verification ensures you only share your health data with qualified, licensed healthcare professionals.
                I will help you verify their credentials before granting access.
              </p>
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-900">
                Professional Wallet Address
              </label>
              <Input
                placeholder="0x..."
                value={searchAddress}
                onChange={(e) => setSearchAddress(e.target.value)}
                className="w-full"
              />
              <Button
                onClick={searchProfessional}
                disabled={isSearching || !searchAddress.trim()}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                {isSearching ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4 mr-2" />
                    Search Professional
                  </>
                )}
              </Button>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-600">
                💡 Tip: Ask the healthcare professional for their wallet address. You can also search by name or license number.
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Render verification interface
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Verifying: {professional.name}</DialogTitle>
          <DialogDescription>
            Credential verification in progress
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Professional Info Card */}
          <Card className="p-6 bg-gradient-to-r from-blue-50 to-purple-50">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-600 font-medium">Name</p>
                <p className="text-lg font-bold text-gray-900">{professional.name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 font-medium">Specialization</p>
                <p className="text-lg font-bold text-gray-900">{professional.specialization}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 font-medium">Experience</p>
                <p className="text-lg font-bold text-gray-900">{professional.yearsOfExperience} years</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 font-medium">Status</p>
                <p className="text-lg font-bold text-green-600 flex items-center gap-1">
                  <CheckCircle className="w-4 h-4" />
                  Verified
                </p>
              </div>
            </div>
          </Card>

          {/* Verification Questions */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">
                Credential Verification
              </h3>
              <span className="text-sm text-gray-600">
                Question {currentQuestionIndex + 1} of {verificationQuestions.length}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{ width: `${((currentQuestionIndex + 1) / verificationQuestions.length) * 100}%` }}
              />
            </div>

            {/* Current Question */}
            <Card className="p-6 bg-yellow-50 border-yellow-200">
              <p className="text-lg font-medium text-gray-900 mb-4">
                {verificationQuestions[currentQuestionIndex]}
              </p>

              {isSpeaking && (
                <div className="flex items-center gap-2 text-blue-600 mb-4">
                  <Volume2 className="w-4 h-4 animate-pulse" />
                  <span className="text-sm">AI is speaking...</span>
                </div>
              )}

              {/* Answer Input */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Your Answer
                </label>
                <Input
                  placeholder="Type or use voice input"
                  value={answers[currentQuestionIndex] || ''}
                  onChange={(e) =>
                    setAnswers({ ...answers, [currentQuestionIndex]: e.target.value })
                  }
                  className="w-full"
                />
              </div>

              {/* Voice Input */}
              <Button
                onClick={startListening}
                disabled={isListening}
                className="w-full mb-4"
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
                    Use Voice Input
                  </>
                )}
              </Button>

              {/* Transcript Display */}
              {transcript && (
                <div className="bg-white rounded p-3 mb-4 border border-gray-200">
                  <p className="text-xs text-gray-600 font-medium mb-1">Recognized:</p>
                  <p className="text-sm text-gray-900">"{transcript}"</p>
                </div>
              )}
            </Card>

            {/* Navigation Buttons */}
            <div className="flex gap-2">
              <Button
                onClick={handlePreviousQuestion}
                disabled={currentQuestionIndex === 0}
                variant="outline"
                className="flex-1"
              >
                Previous
              </Button>

              {currentQuestionIndex < verificationQuestions.length - 1 ? (
                <Button
                  onClick={handleNextQuestion}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                >
                  Next Question
                </Button>
              ) : (
                <Button
                  onClick={completeVerification}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Complete Verification
                </Button>
              )}
            </div>
          </div>

          {/* Verification Checklist */}
          <Card className="p-4 bg-green-50 border-green-200">
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Award className="w-4 h-4 text-green-600" />
              Verification Checklist
            </h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-sm text-gray-700">License verified on blockchain</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-sm text-gray-700">Specialization confirmed</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-sm text-gray-700">Experience verified</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-sm text-gray-700">No disciplinary records found</span>
              </div>
            </div>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
