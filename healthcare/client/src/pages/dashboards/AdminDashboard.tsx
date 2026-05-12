import React from 'react';
import { DashboardWrapper } from '@/components/DashboardWrapper';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, BarChart3, Settings, AlertCircle } from 'lucide-react';

export default function AdminDashboard() {
  return (
    <DashboardWrapper requiredRoles={['admin']}>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Hospital Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">System oversight and institutional management</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="p-6 border-l-4 border-l-blue-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Total Users</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">0</p>
              </div>
              <Users className="w-12 h-12 text-blue-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 border-l-4 border-l-green-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Active Sessions</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">0</p>
              </div>
              <BarChart3 className="w-12 h-12 text-green-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 border-l-4 border-l-purple-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">System Health</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">100%</p>
              </div>
              <Settings className="w-12 h-12 text-purple-600 opacity-20" />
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

        {/* User Management */}
        <Card className="p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">User Management</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white py-6 rounded-lg">
              View All Users
            </Button>
            <Button className="bg-green-600 hover:bg-green-700 text-white py-6 rounded-lg">
              Add New User
            </Button>
            <Button className="bg-purple-600 hover:bg-purple-700 text-white py-6 rounded-lg">
              Manage Roles
            </Button>
            <Button className="bg-orange-600 hover:bg-orange-700 text-white py-6 rounded-lg">
              View Audit Logs
            </Button>
          </div>
        </Card>

        {/* System Monitoring */}
        <Card className="p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">System Monitoring</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <span className="font-medium text-gray-900">Database Status</span>
              <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                Operational
              </span>
            </div>
            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <span className="font-medium text-gray-900">Smart Contract</span>
              <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                Operational
              </span>
            </div>
            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <span className="font-medium text-gray-900">API Services</span>
              <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                Operational
              </span>
            </div>
          </div>
        </Card>
      </div>
    </DashboardWrapper>
  );
}
