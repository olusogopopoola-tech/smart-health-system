import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import Web3 from 'web3';
import contractABI from '../HealthDataSharing.json';

export type UserRole = 'patient' | 'doctor' | 'nurse' | 'admin' | 'family' | 'institute' | 'unregistered';

export interface UserRoles {
  isPatient: boolean;
  isDoctor: boolean;
  isNurse: boolean;
  isAdmin: boolean;
  isFamily: boolean;
  isInstitute: boolean;
}

export interface Web3ContextType {
  // Web3 connection state
  web3: Web3 | null;
  account: string | null;
  contract: any | null;
  isConnected: boolean;
  isConnecting: boolean;
  
  // User roles
  userRoles: UserRoles;
  primaryRole: UserRole;
  
  // Actions
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  switchAccount: (address: string) => void;
  
  // Data fetching
  loading: boolean;
  error: string | null;
  fetchUserRoles: () => Promise<void>;
  
  // Notifications
  notification: { message: string; type: 'success' | 'error' | 'info' | 'warning' } | null;
  setNotification: (notification: any) => void;
  clearNotification: () => void;
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined);

const CONTRACT_ADDRESS = '0x7FcF892C8104c5d07c19f6F5529fEd7609d1250A';

export const Web3Provider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [web3, setWeb3] = useState<Web3 | null>(null);
  const [account, setAccount] = useState<string | null>(null);
  const [contract, setContract] = useState<any>(null);
  const [isConnecting, setIsConnecting] = useState(true); // Start as true to show loading
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notification, setNotification] = useState<any>(null);
  const [initialized, setInitialized] = useState(false);
  
  const [userRoles, setUserRoles] = useState<UserRoles>({
    isPatient: false,
    isDoctor: false,
    isNurse: false,
    isAdmin: false,
    isFamily: false,
    isInstitute: false,
  });

  // Fetch user roles from smart contract
  const fetchUserRoles = useCallback(async (contractInstance?: any, userAccount?: string) => {
    const targetContract = contractInstance || contract;
    const targetAccount = userAccount || account;

    if (!targetContract || !targetAccount) {
      console.log('[Web3] Cannot fetch roles: missing contract or account');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      console.log('[Web3] Fetching user roles for account:', targetAccount);
      
      // Check if patient - returns boolean
      let isPatient = false;
      try {
        isPatient = await targetContract.methods.registeredPatients(targetAccount).call();
        console.log('[Web3] Patient check result:', isPatient);
      } catch (err) {
        console.warn('[Web3] Error checking patient status:', err);
      }
      
      // Check if healthcare expert - returns object with isRegistered property
      let isDoctor = false;
      try {
        const expertData = await targetContract.methods.healthcareExperts(targetAccount).call();
        isDoctor = expertData?.isRegistered === true || expertData?.isRegistered === 'true';
        console.log('[Web3] Doctor check result:', isDoctor);
      } catch (err) {
        console.warn('[Web3] Error checking expert status:', err);
      }
      
      // Check if family member - returns object with isRegistered property
      let isFamily = false;
      try {
        const familyData = await targetContract.methods.familyMembers(targetAccount).call();
        isFamily = familyData?.isRegistered === true || familyData?.isRegistered === 'true';
        console.log('[Web3] Family check result:', isFamily);
      } catch (err) {
        console.warn('[Web3] Error checking family status:', err);
      }
      
      // Check if research institute - returns object with isRegistered property
      let isInstitute = false;
      try {
        const instituteData = await targetContract.methods.researchInstitutes(targetAccount).call();
        isInstitute = instituteData?.isRegistered === true || instituteData?.isRegistered === 'true';
        console.log('[Web3] Institute check result:', isInstitute);
      } catch (err) {
        console.warn('[Web3] Error checking institute status:', err);
      }
      
      const newRoles = {
        isPatient,
        isDoctor,
        isNurse: false, // Nurse role not in contract yet
        isAdmin: false, // Admin role not in contract yet
        isFamily,
        isInstitute,
      };
      
      setUserRoles(newRoles);
      console.log('[Web3] User roles updated:', newRoles);
      setError(null);
    } catch (err: any) {
      console.error('[Web3] Error fetching user roles:', err);
      setError(err.message || 'Failed to fetch user roles');
    } finally {
      setLoading(false);
    }
  }, [contract, account]);

  // Initialize Web3 on component mount - check if wallet is already connected
  const initWeb3 = useCallback(async () => {
    console.log('[Web3] Starting initialization...');
    
    if (typeof window === 'undefined' || !window.ethereum) {
      console.log('[Web3] MetaMask not available');
      setIsConnecting(false);
      setInitialized(true);
      return;
    }

    try {
      setIsConnecting(true);
      console.log('[Web3] Checking for existing wallet connection...');
      
      // Check if already connected
      const accounts = await window.ethereum.request({ method: 'eth_accounts' });
      console.log('[Web3] Existing accounts found:', accounts);
      
      if (accounts && accounts.length > 0) {
        console.log('[Web3] Wallet already connected, setting up Web3...');
        const web3Instance = new Web3(window.ethereum);
        setWeb3(web3Instance);
        setAccount(accounts[0]);
        
        const contractInstance = new web3Instance.eth.Contract(
          contractABI as any,
          CONTRACT_ADDRESS
        );
        setContract(contractInstance);
        
        // Fetch user roles
        console.log('[Web3] Fetching roles for existing account...');
        await fetchUserRoles(contractInstance, accounts[0]);
        console.log('[Web3] Initialization complete - wallet was already connected');
      } else {
        console.log('[Web3] No existing wallet connection found');
      }
    } catch (err: any) {
      console.error('[Web3] Failed to initialize Web3:', err);
      setError(err.message || 'Failed to initialize Web3');
    } finally {
      setIsConnecting(false);
      setInitialized(true);
    }
  }, [fetchUserRoles]);

  // Connect wallet
  const connectWallet = useCallback(async () => {
    if (typeof window === 'undefined' || !window.ethereum) {
      setError('MetaMask is not installed. Please install it to continue.');
      setNotification({
        message: 'MetaMask is not installed. Please install it to continue.',
        type: 'error',
      });
      return;
    }

    try {
      setIsConnecting(true);
      console.log('[Web3] Requesting wallet connection...');
      
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      console.log('[Web3] Wallet connection successful, accounts:', accounts);
      
      if (accounts && accounts.length > 0) {
        const web3Instance = new Web3(window.ethereum);
        setWeb3(web3Instance);
        setAccount(accounts[0]);
        
        const contractInstance = new web3Instance.eth.Contract(
          contractABI as any,
          CONTRACT_ADDRESS
        );
        setContract(contractInstance);
        
        // Fetch user roles
        console.log('[Web3] Fetching roles after wallet connection...');
        await fetchUserRoles(contractInstance, accounts[0]);
        
        setNotification({
          message: `Connected wallet: ${accounts[0].substring(0, 6)}...${accounts[0].substring(38)}`,
          type: 'success',
        });
        setError(null);
      }
    } catch (err: any) {
      console.error('[Web3] Error connecting wallet:', err);
      const errorMessage = err.code === 4001 
        ? 'User rejected the connection request'
        : err.message || 'Failed to connect wallet';
      setError(errorMessage);
      setNotification({
        message: errorMessage,
        type: 'error',
      });
    } finally {
      setIsConnecting(false);
    }
  }, [fetchUserRoles]);

  // Disconnect wallet
  const disconnectWallet = useCallback(() => {
    console.log('[Web3] Disconnecting wallet...');
    setWeb3(null);
    setAccount(null);
    setContract(null);
    setUserRoles({
      isPatient: false,
      isDoctor: false,
      isNurse: false,
      isAdmin: false,
      isFamily: false,
      isInstitute: false,
    });
    setNotification({
      message: 'Wallet disconnected',
      type: 'info',
    });
  }, []);

  // Switch account
  const switchAccount = useCallback((address: string) => {
    console.log('[Web3] Switching to account:', address);
    setAccount(address);
  }, []);

  // Determine primary role
  const getPrimaryRole = (): UserRole => {
    if (userRoles.isAdmin) return 'admin';
    if (userRoles.isDoctor) return 'doctor';
    if (userRoles.isNurse) return 'nurse';
    if (userRoles.isPatient) return 'patient';
    if (userRoles.isFamily) return 'family';
    if (userRoles.isInstitute) return 'institute';
    return 'unregistered';
  };

  // Handle account changes
  useEffect(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      const handleAccountsChanged = (accounts: string[]) => {
        console.log('[Web3] Accounts changed:', accounts);
        if (accounts.length === 0) {
          disconnectWallet();
        } else {
          setAccount(accounts[0]);
          if (contract) {
            fetchUserRoles(contract, accounts[0]);
          }
        }
      };

      const handleChainChanged = () => {
        console.log('[Web3] Chain changed, reloading...');
        window.location.reload();
      };

      window.ethereum?.on('accountsChanged', handleAccountsChanged);
      window.ethereum?.on('chainChanged', handleChainChanged);

      return () => {
        window.ethereum?.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum?.removeListener('chainChanged', handleChainChanged);
      };
    }
  }, [contract, disconnectWallet, fetchUserRoles]);

  // Initialize on mount
  useEffect(() => {
    if (!initialized) {
      initWeb3();
    }
  }, [initialized, initWeb3]);

  const value: Web3ContextType = {
    web3,
    account,
    contract,
    isConnected: !!account,
    isConnecting,
    userRoles,
    primaryRole: getPrimaryRole(),
    connectWallet,
    disconnectWallet,
    switchAccount,
    loading,
    error,
    fetchUserRoles: () => fetchUserRoles(contract, account || undefined),
    notification,
    setNotification,
    clearNotification: () => setNotification(null),
  };

  return <Web3Context.Provider value={value}>{children}</Web3Context.Provider>;
};

export const useWeb3 = (): Web3ContextType => {
  const context = useContext(Web3Context);
  if (context === undefined) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
};
