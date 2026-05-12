import React, { useEffect } from 'react';
import { useWeb3 } from '@/contexts/Web3Context';
import { Button } from '@/components/ui/button';
import { useLocation } from 'wouter';
import { Wallet, Shield, Lock, Users, Loader2 } from 'lucide-react';

export default function Login() {
  const { isConnected, connectWallet, isConnecting, primaryRole, loading } = useWeb3();
  const [, navigate] = useLocation();

  // Redirect based on registration status
  useEffect(() => {
    console.log('[Login] Checking connection status:', { isConnected, primaryRole, isConnecting, loading });
    
    if (isConnected && !isConnecting && !loading) {
      if (primaryRole === 'unregistered') {
        console.log('[Login] User is registered but unregistered, redirecting to role selection');
        navigate('/role-selection');
      } else {
        console.log('[Login] User has role:', primaryRole, 'redirecting to dashboard');
        navigate(`/dashboard/${primaryRole}`);
      }
    }
  }, [isConnected, primaryRole, navigate, isConnecting, loading]);

  // Show loading state while checking for existing wallet connection
  if (isConnecting || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl mb-4">
              <Loader2 className="w-8 h-8 text-white animate-spin" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">MedChain</h1>
            <p className="text-gray-600 mb-8">Checking your wallet connection...</p>
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-200">
              <p className="text-gray-600 mb-4">
                We're verifying your wallet and checking your registration status.
              </p>
              <p className="text-gray-500 text-sm">
                This may take a few seconds...
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">MedChain</h1>
          <p className="text-gray-600">Blockchain-Based Healthcare Management</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome Back</h2>
          <p className="text-gray-600 mb-6">
            Connect your MetaMask wallet to access your healthcare portal
          </p>

          {/* Features List */}
          <div className="space-y-3 mb-8">
            <div className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-900">Secure & Private</p>
                <p className="text-sm text-gray-600">Blockchain-based data protection</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Users className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-900">Multi-Role Access</p>
                <p className="text-sm text-gray-600">Tailored dashboards for your role</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Wallet className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-900">Web3 Native</p>
                <p className="text-sm text-gray-600">Powered by Ethereum blockchain</p>
              </div>
            </div>
          </div>

          {/* Connect Button */}
          <Button
            onClick={connectWallet}
            disabled={isConnecting}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition-all"
          >
            {isConnecting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Connecting...
              </>
            ) : (
              <>
                <Wallet className="w-5 h-5" />
                Connect MetaMask Wallet
              </>
            )}
          </Button>

          {/* Info Text */}
          <p className="text-xs text-gray-500 text-center mt-4">
            Don't have MetaMask? Install it from{' '}
            <a
              href="https://metamask.io"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline font-medium"
            >
              metamask.io
            </a>
          </p>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-gray-600 mt-6">
          By connecting, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  );
}
