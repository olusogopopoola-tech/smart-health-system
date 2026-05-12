import React from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { ProtectedRoute } from './ProtectedRoute';
import { UserRole } from '@/contexts/Web3Context';

interface DashboardWrapperProps {
  children: React.ReactNode;
  requiredRoles?: UserRole[];
}

export const DashboardWrapper: React.FC<DashboardWrapperProps> = ({
  children,
  requiredRoles,
}) => {
  return (
    <ProtectedRoute requiredRoles={requiredRoles}>
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 lg:ml-64 p-4 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
};
