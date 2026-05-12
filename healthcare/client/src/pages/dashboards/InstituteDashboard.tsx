import { useState, useEffect } from 'react';
import { useWeb3 } from '@/contexts/Web3Context';
import { DashboardWrapper } from '@/components/DashboardWrapper';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Loader2, Plus, CheckCircle, Users, FileText, Award, BarChart3, Building2 } from 'lucide-react';
import * as contractUtils from '@/lib/contractUtils';
import { toast } from 'sonner';

export default function InstituteDashboard() {
  const { account, contract, isConnected } = useWeb3();
  const [loading, setLoading] = useState(false);

  // Consent Management State
  const [consents, setConsents] = useState<any[]>([]);
  const [loadingConsents, setLoadingConsents] = useState(false);

  // Patient Reward State
  const [rewardPatientAddress, setRewardPatientAddress] = useState('');
  const [rewardAmount, setRewardAmount] = useState('');
  const [sendingReward, setSendingReward] = useState(false);

  // Projects State
  const [projects, setProjects] = useState<any[]>([]);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDescription, setNewProjectDescription] = useState('');
  const [creatingProject, setCreatingProject] = useState(false);

  // Analytics State
  const [totalPatients, setTotalPatients] = useState(0);
  const [totalExperts, setTotalExperts] = useState(0);
  const [totalConsents, setTotalConsents] = useState(0);

  // Initialize on mount
  useEffect(() => {
    if (isConnected && contract) {
      loadInstituteData();
    }
  }, [isConnected, contract, account]);

  // Load all institute data
  const loadInstituteData = async () => {
    try {
      setLoading(true);
      if (account) {
        await Promise.all([
          loadConsents(),
          loadAnalytics(),
        ]);
      }
    } catch (error: any) {
      console.error('Error loading institute data:', error);
      toast.error('Failed to load institute data');
    } finally {
      setLoading(false);
    }
  };

  // Load consents
  const loadConsents = async () => {
    try {
      setLoadingConsents(true);
      // Placeholder for consents - will be populated from blockchain
      setConsents([]);
      toast.info('Consents will appear here once patients grant permission');
    } catch (error: any) {
      console.error('Error loading consents:', error);
      toast.error('Failed to load consents');
    } finally {
      setLoadingConsents(false);
    }
  };

  // Load analytics
  const loadAnalytics = async () => {
    try {
      const total_patients = await contractUtils.getTotalPatients(contract);
      const total_experts = await contractUtils.getTotalHealthcareExperts(contract);
      
      setTotalPatients(total_patients);
      setTotalExperts(total_experts);
      setTotalConsents(consents.length);
    } catch (error: any) {
      console.error('Error loading analytics:', error);
    }
  };

  // Reward patient
  const handleRewardPatient = async () => {
    if (!rewardPatientAddress.trim()) {
      toast.error('Please enter patient address');
      return;
    }

    if (!rewardAmount.trim()) {
      toast.error('Please enter reward amount');
      return;
    }

    try {
      setSendingReward(true);
      await contractUtils.rewardPatient(contract, account!, rewardPatientAddress, rewardAmount);
      toast.success('Patient rewarded successfully');
      setRewardPatientAddress('');
      setRewardAmount('');
    } catch (error: any) {
      console.error('Error rewarding patient:', error);
      toast.error(error.message || 'Failed to reward patient');
    } finally {
      setSendingReward(false);
    }
  };

  // Create project
  const handleCreateProject = async () => {
    if (!newProjectName.trim()) {
      toast.error('Please enter project name');
      return;
    }

    try {
      setCreatingProject(true);
      // Placeholder for project creation
      const newProject = {
        id: projects.length + 1,
        name: newProjectName,
        description: newProjectDescription,
        createdAt: new Date(),
        status: 'Active',
      };
      setProjects([...projects, newProject]);
      toast.success('Project created successfully');
      setNewProjectName('');
      setNewProjectDescription('');
    } catch (error: any) {
      console.error('Error creating project:', error);
      toast.error('Failed to create project');
    } finally {
      setCreatingProject(false);
    }
  };

  return (
    <DashboardWrapper>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Research Institute Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage research projects, consents, and patient rewards</p>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Patients</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{totalPatients}</p>
              </div>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Healthcare Experts</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{totalExperts}</p>
              </div>
              <FileText className="w-8 h-8 text-green-600" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Consents</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{totalConsents}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-purple-600" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Wallet Address</p>
                <p className="text-xs font-mono text-blue-600 mt-2 break-all">{account?.substring(0, 12)}...</p>
              </div>
              <Building2 className="w-8 h-8 text-orange-600" />
            </div>
          </Card>
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="consents" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="consents">Consents</TabsTrigger>
            <TabsTrigger value="projects">Projects</TabsTrigger>
            <TabsTrigger value="rewards">Rewards</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Consents Tab */}
          <TabsContent value="consents" className="space-y-4">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Consent Management
                </h2>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button className="bg-blue-600 hover:bg-blue-700">
                      <Plus className="w-4 h-4 mr-2" />
                      Request New Consent
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Request New Consent</DialogTitle>
                      <DialogDescription>
                        Enter patient wallet address to request data sharing consent
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <Input
                        placeholder="Patient wallet address (0x...)"
                        className="w-full"
                      />
                      <Textarea
                        placeholder="Research purpose and description"
                        className="w-full min-h-24"
                      />
                      <Button className="w-full bg-blue-600 hover:bg-blue-700">
                        Send Consent Request
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              {loadingConsents ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                </div>
              ) : consents.length > 0 ? (
                <div className="space-y-3">
                  {consents.map((consent, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">Patient {index + 1}</p>
                        <p className="text-xs text-gray-600 mt-1">Status: {consent.status || 'Pending'}</p>
                      </div>
                      <Button size="sm" variant="outline">
                        View Details
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-600">No consents yet. Request consent from patients to access their health data.</p>
                </div>
              )}
            </Card>
          </TabsContent>

          {/* Projects Tab */}
          <TabsContent value="projects" className="space-y-4">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Manage Projects
                </h2>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button className="bg-green-600 hover:bg-green-700">
                      <Plus className="w-4 h-4 mr-2" />
                      New Project
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create New Research Project</DialogTitle>
                      <DialogDescription>
                        Add a new research project to your institute
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <Input
                        placeholder="Project name"
                        value={newProjectName}
                        onChange={(e) => setNewProjectName(e.target.value)}
                      />
                      <Textarea
                        placeholder="Project description"
                        value={newProjectDescription}
                        onChange={(e) => setNewProjectDescription(e.target.value)}
                        className="min-h-24"
                      />
                      <Button
                        onClick={handleCreateProject}
                        disabled={creatingProject}
                        className="w-full bg-green-600 hover:bg-green-700"
                      >
                        {creatingProject ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                        Create Project
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              {projects.length > 0 ? (
                <div className="space-y-3">
                  {projects.map((project) => (
                    <div key={project.id} className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{project.name}</p>
                        <p className="text-sm text-gray-600 mt-1">{project.description}</p>
                        <p className="text-xs text-gray-500 mt-2">Status: {project.status}</p>
                      </div>
                      <Button size="sm" variant="outline">
                        Manage
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <BarChart3 className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-600">No projects yet. Create your first research project.</p>
                </div>
              )}
            </Card>
          </TabsContent>

          {/* Rewards Tab */}
          <TabsContent value="rewards" className="space-y-4">
            <Card className="p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Award className="w-5 h-5" />
                Reward Patients
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">Patient Wallet Address</label>
                  <Input
                    placeholder="0x..."
                    value={rewardPatientAddress}
                    onChange={(e) => setRewardPatientAddress(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">Reward Amount (Wei)</label>
                  <Input
                    placeholder="Amount in Wei"
                    type="number"
                    value={rewardAmount}
                    onChange={(e) => setRewardAmount(e.target.value)}
                  />
                </div>

                <Button
                  onClick={handleRewardPatient}
                  disabled={sendingReward || !rewardPatientAddress.trim() || !rewardAmount.trim()}
                  className="w-full bg-purple-600 hover:bg-purple-700"
                >
                  {sendingReward ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Award className="w-4 h-4 mr-2" />}
                  Send Reward
                </Button>
              </div>

              <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm font-medium text-gray-900">How Rewards Work</p>
                <p className="text-sm text-gray-600 mt-2">
                  Reward patients for participating in your research studies. Patients receive compensation for sharing their health data.
                </p>
              </div>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Data Access Overview</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total Patients Consented</span>
                    <span className="font-bold text-gray-900">{totalConsents}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Active Research Projects</span>
                    <span className="font-bold text-gray-900">{projects.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Healthcare Experts</span>
                    <span className="font-bold text-gray-900">{totalExperts}</span>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Network Statistics</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total Patients in Network</span>
                    <span className="font-bold text-gray-900">{totalPatients}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Healthcare Experts</span>
                    <span className="font-bold text-gray-900">{totalExperts}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Your Institute Status</span>
                    <span className="font-bold text-green-600">Active</span>
                  </div>
                </div>
              </Card>
            </div>

            <Card className="p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Research Impact</h3>
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
                <p className="text-gray-600 mb-4">
                  Your research institute is contributing to advancing healthcare through data-driven research. 
                  The data you access helps improve medical outcomes and patient care.
                </p>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-blue-600">{totalPatients}</p>
                    <p className="text-sm text-gray-600">Patients</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-purple-600">{projects.length}</p>
                    <p className="text-sm text-gray-600">Projects</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-600">{totalConsents}</p>
                    <p className="text-sm text-gray-600">Consents</p>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardWrapper>
  );
}
