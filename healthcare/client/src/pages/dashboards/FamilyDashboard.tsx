import React from 'react';
import { DashboardWrapper } from '@/components/DashboardWrapper';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, FileText, Eye, Lock } from 'lucide-react';

export default function FamilyDashboard() {
  return (
    <DashboardWrapper requiredRoles={['family']}>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Family Member Portal</h1>
          <p className="text-gray-600 mt-2">Access authorized family member health records</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6 border-l-4 border-l-blue-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Family Members</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">0</p>
              </div>
              <Users className="w-12 h-12 text-blue-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 border-l-4 border-l-green-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Shared Records</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">0</p>
              </div>
              <FileText className="w-12 h-12 text-green-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 border-l-4 border-l-purple-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Access Level</p>
                <p className="text-lg font-bold text-gray-900 mt-2">Limited</p>
              </div>
              <Lock className="w-12 h-12 text-purple-600 opacity-20" />
            </div>
          </Card>
        </div>

        {/* Family Members */}
        <Card className="p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Family Members</h2>
          <div className="text-center py-8">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-600">No family members authorized yet</p>
          </div>
        </Card>

        {/* Shared Health Records */}
        <Card className="p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Shared Health Records</h2>
          <div className="text-center py-8">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-600">No shared records available</p>
          </div>
        </Card>

        {/* Access Requests */}
        <Card className="p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Pending Access Requests</h2>
          <div className="text-center py-8">
            <Eye className="w-12 h-12 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-600">No pending requests</p>
          </div>
        </Card>
      </div>
    </DashboardWrapper>
  );
}
