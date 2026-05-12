import React, { useEffect } from 'react';
import { useWeb3, UserRole } from '@/contexts/Web3Context';
import { useLocation } from 'wouter';
import { Loader2, AlertCircle } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: UserRole[];
  fallback?: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRoles = [],
  fallback,
}) => {
  const { isConnected, isConnecting, primaryRole, loading } = useWeb3();
  const [, navigate] = useLocation();

  // Redirect to login if not connected
  useEffect(() => {
    if (!isConnecting && !loading && !isConnected) {
      navigate('/login');
    }
  }, [isConnected, isConnecting, loading, navigate]);

  // Show loading state while checking connection
  if (isConnecting || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Connecting to wallet...</p>
        </div>
      </div>
    );
  }

  // Check if user has required role
  if (requiredRoles.length > 0 && !requiredRoles.includes(primaryRole)) {
    console.warn('Access denied. Required roles:', requiredRoles, 'Current role:', primaryRole);
    return (
      fallback || (
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
          <div className="text-center max-w-md p-8 bg-white rounded-lg shadow-lg">
            <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-red-600 mb-2">Access Denied</h1>
            <p className="text-gray-600 mb-4">
              You don't have permission to access this page.
            </p>
            <div className="bg-gray-50 p-4 rounded mb-6 text-left">
              <p className="text-gray-700 text-sm mb-2">
                <span className="font-semibold">Your role:</span>{' '}
                <span className="capitalize font-mono text-blue-600">{primaryRole}</span>
              </p>
              <p className="text-gray-700 text-sm">
                <span className="font-semibold">Required roles:</span>{' '}
                <span className="font-mono text-blue-600">{requiredRoles.join(', ')}</span>
              </p>
            </div>
            <div className="space-y-2">
              <button
                onClick={() => window.location.reload()}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors font-semibold"
              >
                Refresh Page
              </button>
              <button
                onClick={() => navigate('/login')}
                className="w-full px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition-colors"
              >
                Back to Login
              </button>
            </div>
            <p className="text-gray-500 text-xs mt-6">
              If you recently registered, please refresh the page to update your role.
            </p>
          </div>
        </div>
      )
    );
  }

  return <>{children}</>;
};
