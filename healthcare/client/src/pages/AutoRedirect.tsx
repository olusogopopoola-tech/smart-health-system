import React, { useEffect } from 'react';
import { useWeb3 } from '@/contexts/Web3Context';
import { useLocation } from 'wouter';
import { Loader2 } from 'lucide-react';

/**
 * AutoRedirect component handles automatic navigation based on wallet connection and role status.
 * This ensures that:
 * 1. Connected wallets with a registered role go directly to their dashboard
 * 2. Connected wallets without a role go to role selection
 * 3. Disconnected wallets go to login
 */
export default function AutoRedirect() {
  const { isConnected, isConnecting, primaryRole, loading, account } = useWeb3();
  const [, navigate] = useLocation();

  useEffect(() => {
    // Wait for Web3 to finish initializing
    if (isConnecting || loading) {
      console.log('Web3 still initializing...');
      return;
    }

    console.log('AutoRedirect check:', { isConnected, primaryRole, account });

    // If wallet is connected
    if (isConnected && account) {
      // If user has a registered role, redirect to dashboard
      if (primaryRole !== 'unregistered') {
        console.log(`Redirecting to dashboard for role: ${primaryRole}`);
        navigate(`/dashboard/${primaryRole}`);
      } else {
        // If user is not registered, redirect to role selection
        console.log('User not registered, redirecting to role selection');
        navigate('/role-selection');
      }
    } else {
      // If wallet is not connected, redirect to login
      console.log('Wallet not connected, redirecting to login');
      navigate('/login');
    }
  }, [isConnected, isConnecting, primaryRole, loading, account, navigate]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      <div className="text-center">
        <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-blue-600" />
        <p className="text-gray-600 font-medium">Checking your wallet...</p>
        <p className="text-gray-500 text-sm mt-2">Please wait while we verify your registration</p>
      </div>
    </div>
  );
}
