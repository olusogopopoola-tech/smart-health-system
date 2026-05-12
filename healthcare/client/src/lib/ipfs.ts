/**
 * IPFS Integration Service
 * Handles file uploads to IPFS and CID generation
 * Uses backend proxy service via tRPC to avoid CORS issues
 */

import { trpc } from './trpc';

export interface IPFSUploadResponse {
  cid: string;
  filename: string;
  size: number;
  timestamp: number;
  ipfsUrl: string;
  gatewayUrl: string;
}

/**
 * Upload file to IPFS via backend proxy
 * Must be called from a React component
 * @param file - File to upload
 * @returns Promise with CID and file metadata
 */
export async function uploadToIPFS(file: File): Promise<IPFSUploadResponse> {
  try {
    console.log('[IPFS] Starting upload for file:', file.name);

    // Validate file
    if (!file) {
      throw new Error('No file provided');
    }

    if (file.size === 0) {
      throw new Error('File is empty');
    }

    if (file.size > 100 * 1024 * 1024) {
      throw new Error('File size exceeds 100MB limit');
    }

    // Convert file to base64
    const fileData = await fileToBase64(file);
    const base64Data = fileData.split(',')[1]; // Remove data:image/png;base64, prefix

    // Upload via backend proxy using tRPC
    // This must be called from within a React component context
    const result = await (trpc.ipfs.uploadFile as any).mutate({
      fileName: file.name,
      fileData: base64Data,
      fileType: file.type,
    });

    console.log('[IPFS] Upload successful, CID:', result.cid);

    return {
      cid: result.cid,
      filename: result.fileName,
      size: result.fileSize,
      timestamp: Date.now(),
      ipfsUrl: result.ipfsUrl,
      gatewayUrl: result.gatewayUrl,
    };
  } catch (error: any) {
    console.error('[IPFS] Error uploading file:', error);
    throw new Error(`Failed to upload to IPFS: ${error.message}`);
  }
}

/**
 * Upload multiple files to IPFS
 * @param files - Files to upload
 * @returns Promise with array of CIDs
 */
export async function uploadMultipleToIPFS(files: File[]): Promise<IPFSUploadResponse[]> {
  try {
    console.log('[IPFS] Starting batch upload for', files.length, 'files');

    const results: IPFSUploadResponse[] = [];

    for (const file of files) {
      try {
        const result = await uploadToIPFS(file);
        results.push(result);
      } catch (error: any) {
        console.error(`[IPFS] Failed to upload ${file.name}:`, error);
        // Continue with next file
      }
    }

    console.log('[IPFS] Batch upload successful, received', results.length, 'files');
    return results;
  } catch (error: any) {
    console.error('[IPFS] Error in batch upload:', error);
    throw new Error(`Failed to batch upload to IPFS: ${error.message}`);
  }
}

/**
 * Retrieve file from IPFS
 * @param cid - Content Identifier
 * @returns URL to access the file
 */
export function getIPFSFileURL(cid: string): string {
  // Use Pinata gateway as default
  return `https://gateway.pinata.cloud/ipfs/${cid}`;
}

/**
 * Get IPFS gateway URL for a CID
 * @param cid - Content Identifier
 * @param gateway - Gateway URL (default: Pinata)
 * @returns Full gateway URL
 */
export function getGatewayUrl(cid: string, gateway: string = 'https://gateway.pinata.cloud'): string {
  return `${gateway}/ipfs/${cid}`;
}

/**
 * Get IPFS direct URL
 * @param cid - Content Identifier
 * @returns IPFS URL
 */
export function getIPFSUrl(cid: string): string {
  return `ipfs://${cid}`;
}

/**
 * Convert file to base64 string
 * @param file - File object
 * @returns Base64 encoded file data
 */
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Export tRPC IPFS hooks for use in React components
export const useIPFSHealthCheck = () => {
  return (trpc.ipfs.healthCheck as any).useQuery?.();
};

export const useIPFSUpload = () => {
  return (trpc.ipfs.uploadFile as any).useMutation?.();
};

export const useIPFSPin = () => {
  return (trpc.ipfs.pinFile as any).useMutation?.();
};

export const useIPFSUnpin = () => {
  return (trpc.ipfs.unpinFile as any).useMutation?.();
};

export const useIPFSGetFile = () => {
  return (trpc.ipfs.getFile as any).useQuery?.();
};

export const useIPFSNodeInfo = () => {
  return (trpc.ipfs.getNodeInfo as any).useQuery?.();
};

export const useIPFSListPinned = () => {
  return (trpc.ipfs.listPinnedFiles as any).useQuery?.();
};

export const useIPFSRepoStats = () => {
  return (trpc.ipfs.getRepoStats as any).useQuery?.();
};
