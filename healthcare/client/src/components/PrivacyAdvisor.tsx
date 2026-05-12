import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';
import { Loader2, Volume2, Shield, AlertCircle, CheckCircle, TrendingUp, Lock, Eye, Share2 } from 'lucide-react';
import { toast } from 'sonner';

interface PrivacyAdvisorProps {
  isOpen: boolean;
  onClose: () => void;
  currentScore?: number;
  onScoreUpdate?: (score: number) => void;
}

interface PrivacyRecommendation {
  level: 'low' | 'medium' | 'high';
  score: number;
  title: string;
  description: string;
  risks: string[];
  benefits: string[];
  recommendations: string[];
}

export function PrivacyAdvisor({
  isOpen,
  onClose,
  currentScore = 50,
  onScoreUpdate,
}: PrivacyAdvisorProps) {
  const [privacyScore, setPrivacyScore] = useState(currentScore);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [selectedRecommendation, setSelectedRecommendation] = useState<PrivacyRecommendation | null>(null);

  // Generate recommendations based on score
  const getRecommendation = (score: number): PrivacyRecommendation => {
    if (score < 30) {
      return {
        level: 'low',
        score,
        title: 'Low Privacy Protection',
        description: 'Your data is more accessible to researchers and healthcare professionals.',
        risks: [
          'Data could be accessed by multiple parties',
          'Limited control over data usage',
          'Higher risk of data re-identification',
        ],
        benefits: [
          'Faster research progress',
          'Better personalized healthcare recommendations',
          'More opportunities to contribute to medical advancement',
        ],
        recommendations: [
          'Only use this setting if you trust your healthcare providers',
          'Review data access logs regularly',
          'Consider increasing privacy score for sensitive data',
        ],
      };
    } else if (score < 70) {
      return {
        level: 'medium',
        score,
        title: 'Balanced Privacy Protection',
        description: 'Good balance between data sharing and privacy protection.',
        risks: [
          'Moderate data accessibility',
          'Selective access controls in place',
          'Standard encryption applied',
        ],
        benefits: [
          'Good privacy-research balance',
          'Reasonable data accessibility',
          'Recommended for most users',
        ],
        recommendations: [
          'This is the recommended setting for most patients',
          'Review your data sharing preferences quarterly',
          'Adjust based on your comfort level',
        ],
      };
    } else {
      return {
        level: 'high',
        score,
        title: 'High Privacy Protection',
        description: 'Strict controls on who can access your health data.',
        risks: [
          'Limited research opportunities',
          'May reduce personalized recommendations',
          'Slower data access for emergencies',
        ],
        benefits: [
          'Maximum data protection',
          'Strict access controls',
          'Full encryption and anonymization',
          'You control all data sharing',
        ],
        recommendations: [
          'Ideal if you have sensitive health conditions',
          'Consider emergency access procedures',
          'Verify all professional requests before sharing',
        ],
      };
    }
  };

  // Text-to-speech
  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  // Handle score change
  const handleScoreChange = (value: number[]) => {
    const newScore = value[0];
    setPrivacyScore(newScore);
    const recommendation = getRecommendation(newScore);
    setSelectedRecommendation(recommendation);
  };

  // Announce recommendation
  const announceRecommendation = () => {
    const rec = getRecommendation(privacyScore);
    const text = `Your privacy score is ${rec.score}. ${rec.description} ${rec.recommendations[0]}`;
    speak(text);
  };

  // Save privacy score
  const savePrivacyScore = () => {
    if (onScoreUpdate) {
      onScoreUpdate(privacyScore);
    }
    toast.success('Privacy score updated successfully');
    onClose();
  };

  const recommendation = selectedRecommendation || getRecommendation(privacyScore);

  // Color based on privacy level
  const getColorClass = (level: string) => {
    switch (level) {
      case 'low':
        return 'text-orange-600';
      case 'medium':
        return 'text-blue-600';
      case 'high':
        return 'text-green-600';
      default:
        return 'text-gray-600';
    }
  };

  const getBgColorClass = (level: string) => {
    switch (level) {
      case 'low':
        return 'bg-orange-50 border-orange-200';
      case 'medium':
        return 'bg-blue-50 border-blue-200';
      case 'high':
        return 'bg-green-50 border-green-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Privacy Score Advisor</DialogTitle>
          <DialogDescription>
            AI-guided privacy decision making for your health data
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Current Score Display */}
          <Card className={`p-6 border ${getBgColorClass(recommendation.level)}`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {recommendation.title}
              </h3>
              <Shield className={`w-6 h-6 ${getColorClass(recommendation.level)}`} />
            </div>

            <div className="mb-4">
              <div className="flex items-end justify-between mb-2">
                <span className="text-sm font-medium text-gray-900">Privacy Score</span>
                <span className={`text-3xl font-bold ${getColorClass(recommendation.level)}`}>
                  {privacyScore}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all ${
                    recommendation.level === 'low'
                      ? 'bg-orange-600'
                      : recommendation.level === 'medium'
                      ? 'bg-blue-600'
                      : 'bg-green-600'
                  }`}
                  style={{ width: `${privacyScore}%` }}
                />
              </div>
            </div>

            <p className="text-sm text-gray-700">{recommendation.description}</p>

            {isSpeaking && (
              <div className="mt-3 flex items-center gap-2 text-blue-600">
                <Volume2 className="w-4 h-4 animate-pulse" />
                <span className="text-sm">AI is explaining...</span>
              </div>
            )}
          </Card>

          {/* Privacy Score Slider */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-900">
              Adjust Your Privacy Level
            </label>
            <Slider
              value={[privacyScore]}
              onValueChange={handleScoreChange}
              min={0}
              max={100}
              step={5}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-600">
              <span>Low Privacy (0)</span>
              <span>Medium Privacy (50)</span>
              <span>High Privacy (100)</span>
            </div>
          </div>

          {/* AI Recommendation Button */}
          <Button
            onClick={announceRecommendation}
            className="w-full bg-purple-600 hover:bg-purple-700"
          >
            {isSpeaking ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Listening...
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 mr-2" />
                Hear AI Recommendation
              </>
            )}
          </Button>

          {/* Risks Section */}
          <Card className="p-4 border-red-200 bg-red-50">
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600" />
              Privacy Risks at This Level
            </h4>
            <ul className="space-y-2">
              {recommendation.risks.map((risk, idx) => (
                <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                  <span className="text-red-600 mt-1">•</span>
                  <span>{risk}</span>
                </li>
              ))}
            </ul>
          </Card>

          {/* Benefits Section */}
          <Card className="p-4 border-green-200 bg-green-50">
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Benefits at This Level
            </h4>
            <ul className="space-y-2">
              {recommendation.benefits.map((benefit, idx) => (
                <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                  <span className="text-green-600 mt-1">✓</span>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </Card>

          {/* Recommendations Section */}
          <Card className="p-4 border-blue-200 bg-blue-50">
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              AI Recommendations
            </h4>
            <ul className="space-y-2">
              {recommendation.recommendations.map((rec, idx) => (
                <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                  <span className="text-blue-600 mt-1">→</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </Card>

          {/* Privacy Control Options */}
          <Card className="p-4">
            <h4 className="font-semibold text-gray-900 mb-3">Privacy Control Options</h4>
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 border rounded-lg text-center hover:bg-gray-50 cursor-pointer">
                <Eye className="w-5 h-5 mx-auto mb-2 text-gray-600" />
                <p className="text-xs font-medium text-gray-900">View Access Logs</p>
              </div>
              <div className="p-3 border rounded-lg text-center hover:bg-gray-50 cursor-pointer">
                <Lock className="w-5 h-5 mx-auto mb-2 text-gray-600" />
                <p className="text-xs font-medium text-gray-900">Encryption Settings</p>
              </div>
              <div className="p-3 border rounded-lg text-center hover:bg-gray-50 cursor-pointer">
                <Share2 className="w-5 h-5 mx-auto mb-2 text-gray-600" />
                <p className="text-xs font-medium text-gray-900">Manage Sharing</p>
              </div>
            </div>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={savePrivacyScore}
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Save Privacy Score
            </Button>
          </div>

          {/* Info Box */}
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-600">
              💡 Tip: You can change your privacy score anytime. Your healthcare providers will be notified of any changes that affect their data access.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
