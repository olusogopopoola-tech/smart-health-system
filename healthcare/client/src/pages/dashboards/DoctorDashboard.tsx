import { useState, useEffect } from 'react';
import { useWeb3 } from '@/contexts/Web3Context';
import { DashboardWrapper } from '@/components/DashboardWrapper';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Send, Eye, Clock, AlertCircle, CheckCircle, Users, MessageSquare, FileText } from 'lucide-react';
import * as contractUtils from '@/lib/contractUtils';
import { toast } from 'sonner';

export default function DoctorDashboard() {
  const { account, contract, isConnected } = useWeb3();
  const [loading, setLoading] = useState(false);

  // Patients State
  const [patients, setPatients] = useState<any[]>([]);
  const [loadingPatients, setLoadingPatients] = useState(false);

  // Patient Records State
  const [selectedPatient, setSelectedPatient] = useState<string | null>(null);
  const [patientRecords, setPatientRecords] = useState<any[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);

  // Messaging State
  const [messageText, setMessageText] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);

  // Health Data State
  const [lastHealthDataTime, setLastHealthDataTime] = useState<number | null>(null);
  const [needsHealthData, setNeedsHealthData] = useState(false);
  const [loadingHealthData, setLoadingHealthData] = useState(false);

  // Initialize on mount
  useEffect(() => {
    if (isConnected && contract) {
      loadDoctorData();
    }
  }, [isConnected, contract, account]);

  // Load all doctor data
  const loadDoctorData = async () => {
    try {
      setLoading(true);
      if (account) {
        await loadPatientsList();
      }
    } catch (error: any) {
      console.error('Error loading doctor data:', error);
      toast.error('Failed to load doctor data');
    } finally {
      setLoading(false);
    }
  };

  // Load patients list
  const loadPatientsList = async () => {
    try {
      setLoadingPatients(true);
      if (!account) return;

      // Placeholder: Patients will be populated when they add this doctor to their care team
      setPatients([]);
      toast.info('Patients will appear here once they add you to their care team');
    } catch (error: any) {
      console.error('Error loading patients:', error);
      toast.error('Failed to load patients list');
    } finally {
      setLoadingPatients(false);
    }
  };

  // Load patient health records
  const loadPatientRecords = async (patientAddress: string) => {
    try {
      setLoadingRecords(true);
      setSelectedPatient(patientAddress);

      // Get last health data time
      const lastTime = await contractUtils.getLastHealthDataTime(contract, patientAddress);
      setLastHealthDataTime(lastTime);

      // Check if patient needs to send health data
      const needs = await contractUtils.needsToSendHealthData(contract, patientAddress);
      setNeedsHealthData(needs);

      // Placeholder for health records
      setPatientRecords([]);
    } catch (error: any) {
      console.error('Error loading patient records:', error);
      toast.error('Failed to load patient records');
    } finally {
      setLoadingRecords(false);
    }
  };

  // Check patient health data
  const handleCheckHealthData = async (patientAddress: string) => {
    try {
      setLoadingHealthData(true);
      await loadPatientRecords(patientAddress);
      toast.success('Health data checked successfully');
    } catch (error: any) {
      console.error('Error checking health data:', error);
      toast.error(error.message || 'Failed to check health data');
    } finally {
      setLoadingHealthData(false);
    }
  };

  // Send message to patient
  const handleSendMessage = async (patientAddress: string) => {
    if (!messageText.trim()) {
      toast.error('Please enter a message');
      return;
    }

    try {
      setSendingMessage(true);
      await contractUtils.sendMessageToPatient(contract, account!, patientAddress, messageText);
      toast.success('Message sent successfully');
      setMessageText('');
    } catch (error: any) {
      console.error('Error sending message:', error);
      toast.error(error.message || 'Failed to send message');
    } finally {
      setSendingMessage(false);
    }
  };

  return (
    <DashboardWrapper>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Doctor Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage your patients and health data access</p>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Patients</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{patients.length}</p>
              </div>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Wallet Address</p>
                <p className="text-xs font-mono text-blue-600 mt-2 break-all">{account}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <p className="text-lg font-bold text-green-600 mt-2">Active</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </Card>
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="patients" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="patients">Patients</TabsTrigger>
            <TabsTrigger value="records">Health Records</TabsTrigger>
            <TabsTrigger value="messaging">Messaging</TabsTrigger>
          </TabsList>

          {/* Patients Tab */}
          <TabsContent value="patients" className="space-y-4">
            <Card className="p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Your Patients
              </h2>

              {loadingPatients ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                </div>
              ) : patients.length > 0 ? (
                <div className="space-y-3">
                  {patients.map((patient) => (
                    <div key={patient.address} className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{patient.name}</p>
                        <p className="text-xs text-blue-600 font-mono mt-2 break-all">{patient.address}</p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => loadPatientRecords(patient.address)}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        View Records
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600 text-center py-8">No patients added yet. Patients will appear here once they add you to their care team.</p>
              )}
            </Card>
          </TabsContent>

          {/* Health Records Tab */}
          <TabsContent value="records" className="space-y-4">
            {selectedPatient ? (
              <>
                <Card className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      Patient Health Records
                    </h2>
                    <Button
                      size="sm"
                      onClick={() => handleCheckHealthData(selectedPatient)}
                      disabled={loadingHealthData}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      {loadingHealthData ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                      Check Health Data
                    </Button>
                  </div>

                  {/* Last Health Data Time */}
                  {lastHealthDataTime && lastHealthDataTime > 0 && (
                    <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="text-sm font-medium text-gray-900 flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        Last Health Data Update
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        {new Date(lastHealthDataTime * 1000).toLocaleString()}
                      </p>
                    </div>
                  )}

                  {/* Needs Health Data Alert */}
                  {needsHealthData && (
                    <div className="mb-4 border-yellow-200 bg-yellow-50 rounded-lg p-4">
                      <p className="text-sm font-medium text-yellow-900 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        Patient Needs to Send Updated Health Data
                      </p>
                    </div>
                  )}

                  {/* Health Records List */}
                  {loadingRecords ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                    </div>
                  ) : patientRecords.length > 0 ? (
                    <div className="space-y-3">
                      {patientRecords.map((record, index) => (
                        <div key={index} className="bg-gray-50 p-4 rounded-lg">
                          <p className="font-semibold text-gray-900">{record.filename || `Record ${index + 1}`}</p>
                          <p className="text-xs text-gray-600 mt-1">CID: {record.cid?.substring(0, 20)}...</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {record.timestamp ? new Date(record.timestamp * 1000).toLocaleString() : 'Date unknown'}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-600 text-center py-8">No health records found</p>
                  )}
                </Card>
              </>
            ) : (
              <Card className="p-6">
                <p className="text-gray-600 text-center py-8">Select a patient to view their health records</p>
              </Card>
            )}
          </TabsContent>

          {/* Messaging Tab */}
          <TabsContent value="messaging" className="space-y-4">
            {selectedPatient ? (
              <Card className="p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Send Message to Patient
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-2">Patient Address</label>
                    <Input
                      type="text"
                      value={selectedPatient}
                      disabled
                      className="bg-gray-50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-2">Message</label>
                    <Textarea
                      placeholder="Type your message here..."
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      className="min-h-32"
                    />
                  </div>

                  <Button
                    onClick={() => handleSendMessage(selectedPatient)}
                    disabled={sendingMessage || !messageText.trim()}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    {sendingMessage ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                    Send Message
                  </Button>
                </div>
              </Card>
            ) : (
              <Card className="p-6">
                <p className="text-gray-600 text-center py-8">Select a patient to send them a message</p>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardWrapper>
  );
}
