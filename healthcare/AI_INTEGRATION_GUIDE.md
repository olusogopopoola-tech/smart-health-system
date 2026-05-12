# AI Integration Guide - MedChain Healthcare Platform

## Overview

MedChain now includes advanced AI capabilities for remote patient monitoring with voice-enabled consent guidance, healthcare professional verification, and privacy decision-making. The AI system is designed to help patients understand their data sharing options and make informed decisions about their health information.

## AI Components

### 1. Consent Wizard (`ConsentWizard.tsx`)

**Purpose**: Guide patients through understanding and setting up consent preferences for health data sharing.

**Features**:
- Voice-enabled navigation ("yes", "no", "next", "back")
- Text-to-speech explanations of consent options
- Speech-to-text for voice input
- Step-by-step consent flow:
  1. Welcome and introduction
  2. Research data sharing explanation
  3. Professional verification setup
  4. Privacy score configuration
  5. Confirmation of preferences

**Usage**:
```tsx
import { ConsentWizard } from '@/components/ConsentWizard';

export function PatientDashboard() {
  const [consentWizardOpen, setConsentWizardOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setConsentWizardOpen(true)}>
        Setup Consent
      </Button>
      <ConsentWizard
        isOpen={consentWizardOpen}
        onClose={() => setConsentWizardOpen(false)}
        onConsentComplete={(consent) => {
          console.log('Consent saved:', consent);
          // Save to blockchain via smart contract
        }}
      />
    </>
  );
}
```

**Voice Commands**:
- "yes" / "agree" / "okay" - Accept current option
- "no" / "disagree" - Decline current option
- "next" / "continue" - Move to next step
- "back" / "previous" - Go to previous step

### 2. Professional Verification Guide (`ProfessionalVerificationGuide.tsx`)

**Purpose**: Help patients verify healthcare professional credentials before sharing data.

**Features**:
- Search professionals by wallet address
- AI-guided credential verification
- Voice-enabled Q&A verification process
- Verification checklist with blockchain confirmation
- Professional profile display (name, specialization, experience)

**Usage**:
```tsx
import { ProfessionalVerificationGuide } from '@/components/ProfessionalVerificationGuide';

export function PatientDashboard() {
  const [verificationOpen, setVerificationOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setVerificationOpen(true)}>
        Verify Professional
      </Button>
      <ProfessionalVerificationGuide
        isOpen={verificationOpen}
        onClose={() => setVerificationOpen(false)}
        onVerificationComplete={(professional) => {
          console.log('Professional verified:', professional);
          // Add to approved professionals list
        }}
      />
    </>
  );
}
```

**Verification Process**:
1. Search for professional by wallet address
2. Display professional credentials
3. AI asks verification questions
4. Patient answers via text or voice
5. Verification checklist confirmation
6. Professional added to approved list

### 3. Privacy Advisor (`PrivacyAdvisor.tsx`)

**Purpose**: Guide patients in setting appropriate privacy scores and understanding privacy implications.

**Features**:
- Interactive privacy score slider (0-100)
- AI recommendations based on score level
- Risk and benefit analysis
- Voice-enabled recommendations
- Privacy control options

**Privacy Score Levels**:
- **Low (0-30)**: Data more accessible to researchers, faster research progress
- **Medium (30-70)**: Balanced protection, recommended for most users
- **High (70-100)**: Strict controls, maximum protection

**Usage**:
```tsx
import { PrivacyAdvisor } from '@/components/PrivacyAdvisor';

export function PatientDashboard() {
  const [privacyAdvisorOpen, setPrivacyAdvisorOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setPrivacyAdvisorOpen(true)}>
        Privacy Settings
      </Button>
      <PrivacyAdvisor
        isOpen={privacyAdvisorOpen}
        currentScore={50}
        onClose={() => setPrivacyAdvisorOpen(false)}
        onScoreUpdate={(score) => {
          console.log('Privacy score updated:', score);
          // Update smart contract via setConsentToRI
        }}
      />
    </>
  );
}
```

### 4. Sensor Monitoring (`SensorMonitoring.tsx`)

**Purpose**: Display real-time vital signs from room sensors for remote patient monitoring.

**Features**:
- Real-time vital signs display:
  - Heart rate (bpm)
  - Blood oxygen (%)
  - Temperature (°C)
  - Blood pressure (mmHg)
  - Respiratory rate (breaths/min)
- Abnormal value alerts
- Connection status indicator
- Simulated data for development

**Usage**:
```tsx
import { SensorMonitoring } from '@/components/SensorMonitoring';

export function PatientDashboard() {
  return (
    <SensorMonitoring
      sensorGatewayUrl={process.env.REACT_APP_SENSOR_GATEWAY_URL}
      updateInterval={30000} // 30 seconds
      onDataUpdate={(data) => {
        console.log('Sensor data updated:', data);
        // Store in blockchain if abnormal
      }}
    />
  );
}
```

## Environment Configuration

Add these variables to `.env.local`:

```env
# IPFS Configuration (your server instance)
REACT_APP_IPFS_HOST=5.189.152.130
REACT_APP_IPFS_PORT=5001
REACT_APP_IPFS_PROTOCOL=http

# AI Configuration
VITE_AI_ENABLED=true
VITE_AI_VOICE_ENABLED=true
VITE_AI_CONSENT_GUIDE=true
VITE_AI_PROFESSIONAL_VERIFICATION=true
VITE_AI_PRIVACY_ADVISOR=true

# Sensor Data Configuration
VITE_SENSOR_GATEWAY_URL=http://your-sensor-gateway:port
VITE_SENSOR_UPDATE_INTERVAL=30000
```

## Voice Integration

All AI components support voice input and output using Web Speech API:

### Speech Recognition (Input)
```tsx
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = new SpeechRecognition();
recognition.lang = 'en-US';
recognition.start();
```

### Speech Synthesis (Output)
```tsx
const utterance = new SpeechSynthesisUtterance('Your message');
utterance.rate = 0.9;
utterance.pitch = 1;
window.speechSynthesis.speak(utterance);
```

## Integration with Smart Contract

### Consent Wizard → setConsentToRI()
```tsx
const consentData = {
  researchConsent: true,
  dataSharing: true,
  professionalVerification: true,
  privacyScore: 75
};

// Call smart contract
await contractUtils.setConsentToRI(
  account,
  consentData.researchConsent
);
```

### Privacy Advisor → Privacy Score
```tsx
// Update privacy score in smart contract
await contractUtils.updatePrivacyScore(account, privacyScore);
```

### Professional Verification → Add Healthcare Expert
```tsx
// After verification complete
await contractUtils.addHealthcareExpert(
  account,
  professional.address,
  professional.name
);
```

## Browser Compatibility

- **Chrome/Edge**: Full support (native Web Speech API)
- **Firefox**: Limited voice support (use polyfill)
- **Safari**: Partial support (iOS requires HTTPS)

## Testing Voice Features

1. **Consent Wizard**:
   - Say "yes" to agree to research sharing
   - Say "next" to proceed to next step
   - Say "back" to return to previous step

2. **Professional Verification**:
   - Enter wallet address: `0x1234...`
   - Answer verification questions with voice
   - Say "next" to proceed through questions

3. **Privacy Advisor**:
   - Adjust privacy slider
   - Say "hear AI recommendation" for voice explanation
   - Review risks and benefits

## Troubleshooting

### Voice Input Not Working
- Check browser microphone permissions
- Ensure HTTPS connection (required for some browsers)
- Test microphone in browser settings

### Voice Output Not Working
- Check speaker volume
- Verify speechSynthesis API support
- Check browser audio permissions

### IPFS Connection Issues
- Verify IPFS daemon is running: `http://5.189.152.130:5001`
- Check firewall rules for port 5001
- Verify RPC endpoint in environment variables

### Sensor Data Not Updating
- Check sensor gateway URL in environment
- Verify sensor gateway is running
- Check network connectivity
- Review browser console for errors

## Future Enhancements

1. **Multi-language Support**: Add support for multiple languages in voice guidance
2. **Advanced Analytics**: AI analysis of health trends and patterns
3. **Personalized Recommendations**: AI-driven health recommendations based on sensor data
4. **Integration with EHR**: Connect with electronic health records systems
5. **Real-time Alerts**: AI-powered alert system for critical health events
6. **Predictive Analytics**: ML models to predict health risks

## Security Considerations

1. **Voice Data**: Not stored or transmitted outside patient's device
2. **Privacy**: All consent data encrypted before blockchain storage
3. **Authentication**: Voice verification linked to wallet address
4. **Audit Trail**: All AI interactions logged for compliance

## Support

For issues or questions about AI integration:
1. Check browser console for errors
2. Verify environment variables are set correctly
3. Test with simulated data first
4. Review smart contract logs for transaction failures

