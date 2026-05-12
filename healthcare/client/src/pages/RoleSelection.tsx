import React, { useState } from 'react';
import { useWeb3 } from '@/contexts/Web3Context';
import { Button } from '@/components/ui/button';
import { useLocation } from 'wouter';
import { Heart, Stethoscope, Users, Shield, Home, Building2, Loader2 } from 'lucide-react';
import { useEffect } from 'react';

interface RoleOption {
  id: string;
  name: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
}

const roles: RoleOption[] = [
  {
    id: 'patient',
    name: 'registerAsPatient',
    title: 'Patient',
    description: 'Manage your health data and control data sharing',
    icon: <Heart className="w-8 h-8" />,
    color: 'from-pink-500 to-rose-500',
  },
  {
    id: 'doctor',
    name: 'registerAsHealthcareExpert',
    title: 'Doctor / Healthcare Expert',
    description: 'Access patient records and provide consultations',
    icon: <Stethoscope className="w-8 h-8" />,
    color: 'from-blue-500 to-cyan-500',
  },
  {
    id: 'family',
    name: 'registerAsFamilyMember',
    title: 'Family Member',
    description: 'Access authorized family member health records',
    icon: <Users className="w-8 h-8" />,
    color: 'from-green-500 to-emerald-500',
  },
  {
    id: 'institute',
    name: 'registerAsResearchInstitute',
    title: 'Research Institute',
    description: 'Manage research data and patient consents',
    icon: <Building2 className="w-8 h-8" />,
    color: 'from-purple-500 to-indigo-500',
  },
];

export default function RoleSelection() {
  const { contract, account, loading, fetchUserRoles } = useWeb3();
  const [, navigate] = useLocation();
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [registering, setRegistering] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    specialization: '',
    yearsOfExperience: '',
  });

  const handleRegister = async () => {
    if (!contract || !account) {
      alert('Please connect your wallet first');
      return;
    }

    try {
      setRegistering(true);
      console.log('Starting registration for role:', selectedRole);

      if (selectedRole === 'patient') {
        console.log('Registering as patient...');
        await contract.methods.registerAsPatient().send({ from: account });
      } else if (selectedRole === 'doctor') {
        const years = parseInt(formData.yearsOfExperience) || 0;
        console.log('Registering as doctor...');
        await contract.methods
          .registerAsHealthcareExpert(formData.name, formData.specialization, years)
          .send({ from: account });
      } else if (selectedRole === 'family') {
        console.log('Registering as family member...');
        await contract.methods.registerAsFamilyMember(formData.name).send({ from: account });
      } else if (selectedRole === 'institute') {
        console.log('Registering as research institute...');
        await contract.methods.registerAsResearchInstitute(formData.name).send({ from: account });
      }

      console.log('Registration transaction completed, refreshing roles...');
      
      // Wait a moment for blockchain to update, then refresh user roles
      setTimeout(async () => {
        console.log('Refreshing user roles after registration...');
        await fetchUserRoles();
        
        // Check if role was successfully registered
        setTimeout(() => {
          console.log('Navigating to dashboard...');
          navigate(`/dashboard/${selectedRole}`);
        }, 500);
      }, 1000);
    } catch (error: any) {
      console.error('Registration error:', error);
      alert(`Registration failed: ${error.message}`);
      setRegistering(false);
    }
  };

  const selectedRoleData = roles.find((r) => r.id === selectedRole);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Select Your Role</h1>
          <p className="text-xl text-gray-600">
            Choose how you want to use HealthChain
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Role Selection Cards */}
          <div className="space-y-4">
            {roles.map((role) => (
              <button
                key={role.id}
                onClick={() => {
                  setSelectedRole(role.id);
                  setFormData({ name: '', specialization: '', yearsOfExperience: '' });
                }}
                className={`w-full p-6 rounded-xl border-2 transition-all text-left ${
                  selectedRole === role.id
                    ? 'border-blue-600 bg-blue-50 shadow-lg'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-lg bg-gradient-to-br ${role.color} text-white`}>
                    {role.icon}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{role.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{role.description}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Registration Form */}
          <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200 h-fit sticky top-8">
            {selectedRole ? (
              <>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Register as {selectedRoleData?.title}
                </h2>

                <div className="space-y-4">
                  {/* Name Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {selectedRole === 'doctor' ? 'Full Name' : 'Name'}
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      placeholder={
                        selectedRole === 'doctor'
                          ? 'Dr. John Doe'
                          : selectedRole === 'institute'
                          ? 'Research Institute Name'
                          : 'Your Name'
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Specialization Field (Doctor only) */}
                  {selectedRole === 'doctor' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Specialization
                      </label>
                      <input
                        type="text"
                        value={formData.specialization}
                        onChange={(e) =>
                          setFormData({ ...formData, specialization: e.target.value })
                        }
                        placeholder="e.g., Cardiology, Neurology"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  )}

                  {/* Years of Experience Field (Doctor only) */}
                  {selectedRole === 'doctor' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Years of Experience
                      </label>
                      <input
                        type="number"
                        value={formData.yearsOfExperience}
                        onChange={(e) =>
                          setFormData({ ...formData, yearsOfExperience: e.target.value })
                        }
                        placeholder="e.g., 10"
                        min="0"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  )}

                  {/* Register Button */}
                  <Button
                    onClick={handleRegister}
                    disabled={registering || loading || !formData.name}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg mt-6 flex items-center justify-center gap-2"
                  >
                    {registering ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Registering...
                      </>
                    ) : (
                      <>
                        <Shield className="w-4 h-4" />
                        Complete Registration
                      </>
                    )}
                  </Button>

                  <p className="text-xs text-gray-500 text-center mt-4">
                    This action will be recorded on the blockchain
                  </p>
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <Home className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">Select a role to get started</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
