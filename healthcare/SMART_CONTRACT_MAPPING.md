# Smart Contract Function Mapping

This document maps all smart contract functions to their required UI implementations in the MedChain platform.

## Patient Functions

| Function | Purpose | UI Location | Status |
|----------|---------|-------------|--------|
| `registerAsPatient()` | Register as patient | Role Selection Page | ✓ Implemented |
| `addHealthcareExpert(address)` | Add doctor to patient's list | Patient Dashboard | ❌ Missing |
| `removeHealthcareExpert(address)` | Remove doctor from patient's list | Patient Dashboard | ❌ Missing |
| `addFamilyMember(address)` | Add family member | Patient Dashboard | ❌ Missing |
| `removeFamilyMember(address)` | Remove family member | Patient Dashboard | ❌ Missing |
| `sendHealthData(string)` | Send health data to doctors/family | Patient Dashboard | ❌ Missing |
| `viewNotifications()` | View messages from doctors | Patient Dashboard | ❌ Missing |
| `setConsentToRI(bool)` | Give/withdraw consent for research | Patient Dashboard | ❌ Missing |
| `getPrivacyScore(address)` | Calculate privacy score | Patient Dashboard | ❌ Missing |

## Doctor/Healthcare Expert Functions

| Function | Purpose | UI Location | Status |
|----------|---------|-------------|--------|
| `registerAsHealthcareExpert(name, spec, exp)` | Register as doctor | Role Selection Page | ✓ Implemented |
| `sendMessageToPatient(patient, message)` | Send message to patient | Doctor Dashboard | ❌ Missing |
| `sendHealthDataToRI(patient, institute, data)` | Send patient data to research | Doctor Dashboard | ❌ Missing |
| `getLastHealthDataTime(patient)` | Check when patient sent data | Doctor Dashboard | ❌ Missing |
| `needsToSendHealthData(patient)` | Check if patient needs reminder | Doctor Dashboard | ❌ Missing |

## Research Institute Functions

| Function | Purpose | UI Location | Status |
|----------|---------|-------------|--------|
| `registerAsResearchInstitute(name)` | Register as research institute | Role Selection Page | ✓ Implemented |
| `rewardPatient(patient)` | Send payment to patient | Research Dashboard | ❌ Missing |

## Family Member Functions

| Function | Purpose | UI Location | Status |
|----------|---------|-------------|--------|
| `registerAsFamilyMember(name)` | Register as family member | Role Selection Page | ✓ Implemented |
| (No specific functions - receives notifications) | View shared health data | Family Dashboard | ❌ Missing |

## View/Query Functions (Available to All)

| Function | Purpose | Usage |
|----------|---------|-------|
| `getTotalHealthcareExperts()` | Get expert count | Display stats |
| `getHealthcareExpertAddresses()` | Get all experts | Populate expert list |
| `getTotalPatients()` | Get patient count | Display stats |
| `getPatientAddresses()` | Get all patients | Populate patient list |
| `getLastHealthDataTime(patient)` | Get last data send time | Doctor dashboard |
| `needsToSendHealthData(patient)` | Check if overdue | Doctor dashboard |
| `getPrivacyScore(patient)` | Calculate privacy | Patient dashboard |

## IPFS Integration Requirements

- **Upload Location**: Patient Dashboard - Health Data Upload section
- **Process**: User uploads file → IPFS generates CID → CID sent to smart contract via `sendHealthData()`
- **IPFS Endpoint**: Internal IPFS daemon (user's server)
- **Return Value**: CID (Content Identifier) to be stored on blockchain

## Events to Monitor

| Event | Triggered By | UI Action |
|-------|-------------|-----------|
| `HealthcareExpertAdded` | `addHealthcareExpert()` | Refresh doctor list |
| `HealthcareExpertRemoved` | `removeHealthcareExpert()` | Refresh doctor list |
| `FamilyMemberAdded` | `addFamilyMember()` | Refresh family list |
| `FamilyMemberRemoved` | `removeFamilyMember()` | Refresh family list |
| `HealthDataSent` | `sendHealthData()` | Show confirmation |
| `MessageSent` | `sendMessageToPatient()` | Show notification |
| `PatientConsentToRI` | `setConsentToRI()` | Update privacy settings |
| `PatientRewarded` | `rewardPatient()` | Show reward notification |

## Implementation Priority

1. **High Priority** (Core functionality):
   - IPFS upload integration
   - Add/Remove Healthcare Experts
   - Add/Remove Family Members
   - Send Health Data
   - Send Messages to Patient
   - Privacy Settings (setConsentToRI)

2. **Medium Priority** (Supporting features):
   - View Notifications
   - Privacy Score calculation
   - Last Health Data Time checks
   - Needs to Send Health Data checks

3. **Low Priority** (Analytics/Rewards):
   - Reward Patient function
   - Send Health Data to RI
