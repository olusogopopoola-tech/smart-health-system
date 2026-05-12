import React from 'react';
import { DashboardWrapper } from '@/components/DashboardWrapper';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Heart, Clock, AlertCircle } from 'lucide-react';

export default function NurseDashboard() {
  return (
    <DashboardWrapper requiredRoles={['nurse']}>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Nurse Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage patient care and health records</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="p-6 border-l-4 border-l-blue-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Patients Under Care</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">0</p>
              </div>
              <Users className="w-12 h-12 text-blue-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 border-l-4 border-l-green-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Vital Signs Recorded</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">0</p>
              </div>
              <Heart className="w-12 h-12 text-green-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 border-l-4 border-l-purple-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Pending Tasks</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">0</p>
              </div>
              <Clock className="w-12 h-12 text-purple-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 border-l-4 border-l-red-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Alerts</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">0</p>
              </div>
              <AlertCircle className="w-12 h-12 text-red-600 opacity-20" />
            </div>
          </Card>
        </div>

        {/* Patient Care Management */}
        <Card className="p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Patient Care Management</h2>
          <div className="text-center py-8">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-600">No patients assigned yet</p>
          </div>
        </Card>

        {/* Vital Signs Entry */}
        <Card className="p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Record Vital Signs</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white py-6 rounded-lg">
              Record Blood Pressure
            </Button>
            <Button className="bg-green-600 hover:bg-green-700 text-white py-6 rounded-lg">
              Record Temperature
            </Button>
            <Button className="bg-purple-600 hover:bg-purple-700 text-white py-6 rounded-lg">
              Record Heart Rate
            </Button>
            <Button className="bg-orange-600 hover:bg-orange-700 text-white py-6 rounded-lg">
              Record Oxygen Level
            </Button>
          </div>
        </Card>
      </div>
    </DashboardWrapper>
  );
}
