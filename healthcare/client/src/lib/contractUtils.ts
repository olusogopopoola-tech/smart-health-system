/**
 * Smart Contract Utilities
 * Helper functions for calling HealthDataSharing contract methods
 */

import Web3 from 'web3';
import contractABI from '../HealthDataSharing.json';

const CONTRACT_ADDRESS = '0x7FcF892C8104c5d07c19f6F5529fEd7609d1250A';

/**
 * Get contract instance
 */
export function getContractInstance(web3: Web3): any {
  return new web3.eth.Contract(contractABI as any, CONTRACT_ADDRESS);
}

/**
 * Patient Functions
 */

export async function addHealthcareExpert(
  contract: any,
  account: string,
  expertAddress: string
): Promise<string> {
  try {
    console.log('[Contract] Adding healthcare expert:', expertAddress);
    const tx = contract.methods.addHealthcareExpert(expertAddress);
    const gas = await tx.estimateGas({ from: account });
    const receipt = await tx.send({ from: account, gas });
    console.log('[Contract] Expert added successfully');
    return receipt.transactionHash;
  } catch (error: any) {
    console.error('[Contract] Error adding expert:', error);
    throw new Error(`Failed to add healthcare expert: ${error.message}`);
  }
}

export async function removeHealthcareExpert(
  contract: any,
  account: string,
  expertAddress: string
): Promise<string> {
  try {
    console.log('[Contract] Removing healthcare expert:', expertAddress);
    const tx = contract.methods.removeHealthcareExpert(expertAddress);
    const gas = await tx.estimateGas({ from: account });
    const receipt = await tx.send({ from: account, gas });
    console.log('[Contract] Expert removed successfully');
    return receipt.transactionHash;
  } catch (error: any) {
    console.error('[Contract] Error removing expert:', error);
    throw new Error(`Failed to remove healthcare expert: ${error.message}`);
  }
}

export async function addFamilyMember(
  contract: any,
  account: string,
  familyMemberAddress: string
): Promise<string> {
  try {
    console.log('[Contract] Adding family member:', familyMemberAddress);
    const tx = contract.methods.addFamilyMember(familyMemberAddress);
    const gas = await tx.estimateGas({ from: account });
    const receipt = await tx.send({ from: account, gas });
    console.log('[Contract] Family member added successfully');
    return receipt.transactionHash;
  } catch (error: any) {
    console.error('[Contract] Error adding family member:', error);
    throw new Error(`Failed to add family member: ${error.message}`);
  }
}

export async function removeFamilyMember(
  contract: any,
  account: string,
  familyMemberAddress: string
): Promise<string> {
  try {
    console.log('[Contract] Removing family member:', familyMemberAddress);
    const tx = contract.methods.removeFamilyMember(familyMemberAddress);
    const gas = await tx.estimateGas({ from: account });
    const receipt = await tx.send({ from: account, gas });
    console.log('[Contract] Family member removed successfully');
    return receipt.transactionHash;
  } catch (error: any) {
    console.error('[Contract] Error removing family member:', error);
    throw new Error(`Failed to remove family member: ${error.message}`);
  }
}

export async function sendHealthData(
  contract: any,
  account: string,
  dataCID: string
): Promise<string> {
  try {
    console.log('[Contract] Sending health data with CID:', dataCID);
    const tx = contract.methods.sendHealthData(dataCID);
    const gas = await tx.estimateGas({ from: account });
    const receipt = await tx.send({ from: account, gas });
    console.log('[Contract] Health data sent successfully');
    return receipt.transactionHash;
  } catch (error: any) {
    console.error('[Contract] Error sending health data:', error);
    throw new Error(`Failed to send health data: ${error.message}`);
  }
}

export async function setConsentToRI(
  contract: any,
  account: string,
  consent: boolean
): Promise<string> {
  try {
    console.log('[Contract] Setting consent to RI:', consent);
    const tx = contract.methods.setConsentToRI(consent);
    const gas = await tx.estimateGas({ from: account });
    const receipt = await tx.send({ from: account, gas });
    console.log('[Contract] Consent updated successfully');
    return receipt.transactionHash;
  } catch (error: any) {
    console.error('[Contract] Error setting consent:', error);
    throw new Error(`Failed to set consent: ${error.message}`);
  }
}

export async function getPrivacyScore(
  contract: any,
  patientAddress: string
): Promise<number> {
  try {
    console.log('[Contract] Getting privacy score for:', patientAddress);
    const score = await contract.methods.getPrivacyScore(patientAddress).call();
    console.log('[Contract] Privacy score:', score);
    return parseInt(score);
  } catch (error: any) {
    console.error('[Contract] Error getting privacy score:', error);
    throw new Error(`Failed to get privacy score: ${error.message}`);
  }
}

export async function viewNotifications(contract: any, account: string): Promise<string[]> {
  try {
    console.log('[Contract] Fetching notifications');
    const notifications = await contract.methods.viewNotifications().call({ from: account });
    console.log('[Contract] Notifications:', notifications);
    return notifications;
  } catch (error: any) {
    console.error('[Contract] Error fetching notifications:', error);
    throw new Error(`Failed to fetch notifications: ${error.message}`);
  }
}

/**
 * Doctor/Healthcare Expert Functions
 */

export async function sendMessageToPatient(
  contract: any,
  account: string,
  patientAddress: string,
  message: string
): Promise<string> {
  try {
    console.log('[Contract] Sending message to patient:', patientAddress);
    const tx = contract.methods.sendMessageToPatient(patientAddress, message);
    const gas = await tx.estimateGas({ from: account });
    const receipt = await tx.send({ from: account, gas });
    console.log('[Contract] Message sent successfully');
    return receipt.transactionHash;
  } catch (error: any) {
    console.error('[Contract] Error sending message:', error);
    throw new Error(`Failed to send message: ${error.message}`);
  }
}

export async function sendHealthDataToRI(
  contract: any,
  account: string,
  patientAddress: string,
  riAddress: string,
  dataCID: string
): Promise<string> {
  try {
    console.log('[Contract] Sending health data to RI');
    const tx = contract.methods.sendHealthDataToRI(patientAddress, riAddress, dataCID);
    const gas = await tx.estimateGas({ from: account });
    const receipt = await tx.send({ from: account, gas });
    console.log('[Contract] Health data sent to RI successfully');
    return receipt.transactionHash;
  } catch (error: any) {
    console.error('[Contract] Error sending data to RI:', error);
    throw new Error(`Failed to send data to RI: ${error.message}`);
  }
}

export async function getLastHealthDataTime(
  contract: any,
  patientAddress: string
): Promise<number> {
  try {
    console.log('[Contract] Getting last health data time for:', patientAddress);
    const timestamp = await contract.methods.getLastHealthDataTime(patientAddress).call();
    console.log('[Contract] Last health data time:', timestamp);
    return parseInt(timestamp);
  } catch (error: any) {
    console.error('[Contract] Error getting last health data time:', error);
    throw new Error(`Failed to get last health data time: ${error.message}`);
  }
}

export async function needsToSendHealthData(
  contract: any,
  patientAddress: string
): Promise<boolean> {
  try {
    console.log('[Contract] Checking if patient needs to send health data:', patientAddress);
    const needs = await contract.methods.needsToSendHealthData(patientAddress).call();
    console.log('[Contract] Needs to send health data:', needs);
    return needs;
  } catch (error: any) {
    console.error('[Contract] Error checking health data status:', error);
    throw new Error(`Failed to check health data status: ${error.message}`);
  }
}

/**
 * Research Institute Functions
 */

export async function rewardPatient(
  contract: any,
  account: string,
  patientAddress: string,
  rewardAmount: string
): Promise<string> {
  try {
    console.log('[Contract] Rewarding patient:', patientAddress, 'amount:', rewardAmount);
    const tx = contract.methods.rewardPatient(patientAddress);
    const gas = await tx.estimateGas({ from: account, value: rewardAmount });
    const receipt = await tx.send({ from: account, value: rewardAmount, gas });
    console.log('[Contract] Patient rewarded successfully');
    return receipt.transactionHash;
  } catch (error: any) {
    console.error('[Contract] Error rewarding patient:', error);
    throw new Error(`Failed to reward patient: ${error.message}`);
  }
}

/**
 * Query Functions (Available to All)
 */

export async function getHealthcareExpertAddresses(contract: any): Promise<string[]> {
  try {
    console.log('[Contract] Fetching healthcare expert addresses');
    const experts = await contract.methods.getHealthcareExpertAddresses().call();
    console.log('[Contract] Found', experts.length, 'experts');
    return experts;
  } catch (error: any) {
    console.error('[Contract] Error fetching experts:', error);
    throw new Error(`Failed to fetch experts: ${error.message}`);
  }
}

export async function getHealthcareExpertDetails(
  contract: any,
  expertAddress: string
): Promise<any> {
  try {
    console.log('[Contract] Fetching expert details:', expertAddress);
    const expert = await contract.methods.healthcareExperts(expertAddress).call();
    console.log('[Contract] Expert details:', expert);
    return expert;
  } catch (error: any) {
    console.error('[Contract] Error fetching expert details:', error);
    throw new Error(`Failed to fetch expert details: ${error.message}`);
  }
}

export async function getFamilyMemberDetails(
  contract: any,
  familyAddress: string
): Promise<any> {
  try {
    console.log('[Contract] Fetching family member details:', familyAddress);
    const family = await contract.methods.familyMembers(familyAddress).call();
    console.log('[Contract] Family member details:', family);
    return family;
  } catch (error: any) {
    console.error('[Contract] Error fetching family member details:', error);
    throw new Error(`Failed to fetch family member details: ${error.message}`);
  }
}

export async function getPatientExpertsList(
  contract: any,
  patientAddress: string
): Promise<string[]> {
  try {
    console.log('[Contract] Fetching patient experts list:', patientAddress);
    const experts = await contract.methods.patientExpertsList(patientAddress).call();
    console.log('[Contract] Patient has', experts.length, 'experts');
    return experts;
  } catch (error: any) {
    console.error('[Contract] Error fetching patient experts:', error);
    throw new Error(`Failed to fetch patient experts: ${error.message}`);
  }
}

export async function getPatientFamilyMembersList(
  contract: any,
  patientAddress: string
): Promise<string[]> {
  try {
    console.log('[Contract] Fetching patient family members list:', patientAddress);
    const family = await contract.methods.patientFamilyMembersList(patientAddress).call();
    console.log('[Contract] Patient has', family.length, 'family members');
    return family;
  } catch (error: any) {
    console.error('[Contract] Error fetching patient family members:', error);
    throw new Error(`Failed to fetch patient family members: ${error.message}`);
  }
}

export async function getPatientConsentToRI(
  contract: any,
  patientAddress: string
): Promise<boolean> {
  try {
    console.log('[Contract] Checking patient consent to RI:', patientAddress);
    // patientConsentToRI is a public mapping, access it directly
    const consent = await contract.methods.patientConsentToRI(patientAddress).call();
    console.log('[Contract] Patient consent to RI:', consent);
    return Boolean(consent);
  } catch (error: any) {
    console.error('[Contract] Error checking consent:', error);
    // If method doesn't exist, return false as default
    return false;
  }
}

export async function getTotalHealthcareExperts(contract: any): Promise<number> {
  try {
    const total = await contract.methods.getTotalHealthcareExperts().call();
    return parseInt(total);
  } catch (error: any) {
    throw new Error(`Failed to get total experts: ${error.message}`);
  }
}

export async function getTotalPatients(contract: any): Promise<number> {
  try {
    const total = await contract.methods.getTotalPatients().call();
    return parseInt(total);
  } catch (error: any) {
    throw new Error(`Failed to get total patients: ${error.message}`);
  }
}
