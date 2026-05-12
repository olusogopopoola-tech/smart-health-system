import { publicProcedure, protectedProcedure, router } from '../_core/trpc';
import { z } from 'zod';
import FormData from 'form-data';
import fetch from 'node-fetch';
import { Readable } from 'stream';

// IPFS configuration
const IPFS_HOST = process.env.IPFS_HOST || '5.189.152.130';
const IPFS_PORT = process.env.IPFS_PORT || '5001';
const IPFS_PROTOCOL = process.env.IPFS_PROTOCOL || 'http';
const IPFS_API_URL = `${IPFS_PROTOCOL}://${IPFS_HOST}:${IPFS_PORT}`;

export const ipfsRouter = router({
  // Health check for IPFS connection
  healthCheck: publicProcedure.query(async () => {
    try {
      const response = await fetch(`${IPFS_API_URL}/api/v0/version`, {
        method: 'POST',
      });

      if (response.ok) {
        const data = (await response.json()) as any;
        return {
          connected: true,
          version: data.Version,
          message: 'IPFS daemon is running',
        };
      } else {
        return {
          connected: false,
          version: null,
          message: `IPFS returned status ${response.status}`,
        };
      }
    } catch (error: any) {
      console.error('[IPFS Health Check] Error:', error.message);
      return {
        connected: false,
        version: null,
        message: `Failed to connect to IPFS: ${error.message}`,
      };
    }
  }),

  // Upload file to IPFS and return CID
  uploadFile: protectedProcedure
    .input(
      z.object({
        fileName: z.string(),
        fileData: z.string(), // base64 encoded file data
        fileType: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        // Validate file size (max 100MB)
        const buffer = Buffer.from(input.fileData, 'base64');
        const fileSizeInMB = buffer.length / (1024 * 1024);

        if (fileSizeInMB > 100) {
          throw new Error(`File size exceeds 100MB limit (${fileSizeInMB.toFixed(2)}MB)`);
        }

        // Create form data
        const form = new FormData();
        form.append('file', buffer, {
          filename: input.fileName,
          contentType: input.fileType,
        });

        // Upload to IPFS
      const response = await fetch(`${IPFS_API_URL}/api/v0/add?progress=false`, {
        method: 'POST',
        body: form as any,
      });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`IPFS upload failed: ${response.status} - ${errorText}`);
        }

        const data = (await response.json()) as any;

        console.log(`[IPFS Upload] File uploaded: ${input.fileName} -> ${data.Hash}`);

        return {
          success: true,
          cid: data.Hash,
          fileName: input.fileName,
          fileSize: buffer.length,
          timestamp: new Date(),
          ipfsUrl: `ipfs://${data.Hash}`,
          gatewayUrl: `https://gateway.pinata.cloud/ipfs/${data.Hash}`,
        };
      } catch (error: any) {
        console.error('[IPFS Upload] Error:', error.message);
        throw new Error(`Failed to upload file to IPFS: ${error.message}`);
      }
    }),

  // Get file from IPFS by CID
  getFile: publicProcedure
    .input(z.object({ cid: z.string() }))
    .query(async ({ input }) => {
      try {
        const response = await fetch(`${IPFS_API_URL}/api/v0/cat?arg=${input.cid}`, {
          method: 'POST',
        });

        if (!response.ok) {
          throw new Error(`Failed to retrieve file: ${response.status}`);
        }

        const buffer = await response.buffer();
        const base64Data = buffer.toString('base64');

        return {
          success: true,
          cid: input.cid,
          data: base64Data,
          size: buffer.length,
        };
      } catch (error: any) {
        console.error('[IPFS Get] Error:', error.message);
        throw new Error(`Failed to retrieve file from IPFS: ${error.message}`);
      }
    }),

  // Pin file on IPFS (make it persistent)
  pinFile: protectedProcedure
    .input(z.object({ cid: z.string() }))
    .mutation(async ({ input }) => {
      try {
        const response = await fetch(`${IPFS_API_URL}/api/v0/pin/add?arg=${input.cid}`, {
          method: 'POST',
        });

        if (!response.ok) {
          throw new Error(`Failed to pin file: ${response.status}`);
        }

        const data = (await response.json()) as any;

        console.log(`[IPFS Pin] File pinned: ${input.cid}`);

        return {
          success: true,
          cid: input.cid,
          pinned: true,
          message: 'File pinned successfully',
        };
      } catch (error: any) {
        console.error('[IPFS Pin] Error:', error.message);
        throw new Error(`Failed to pin file: ${error.message}`);
      }
    }),

  // Unpin file from IPFS
  unpinFile: protectedProcedure
    .input(z.object({ cid: z.string() }))
    .mutation(async ({ input }) => {
      try {
        const response = await fetch(`${IPFS_API_URL}/api/v0/pin/rm?arg=${input.cid}`, {
          method: 'POST',
        });

        if (!response.ok) {
          throw new Error(`Failed to unpin file: ${response.status}`);
        }

        console.log(`[IPFS Unpin] File unpinned: ${input.cid}`);

        return {
          success: true,
          cid: input.cid,
          pinned: false,
          message: 'File unpinned successfully',
        };
      } catch (error: any) {
        console.error('[IPFS Unpin] Error:', error.message);
        throw new Error(`Failed to unpin file: ${error.message}`);
      }
    }),

  // Get IPFS node info
  getNodeInfo: publicProcedure.query(async () => {
    try {
      const response = await fetch(`${IPFS_API_URL}/api/v0/id`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error(`Failed to get node info: ${response.status}`);
      }

      const data = (await response.json()) as any;

      return {
        success: true,
        nodeId: data.ID,
        agentVersion: data.AgentVersion,
        publicKey: data.PublicKey,
        addresses: data.Addresses,
      };
    } catch (error: any) {
      console.error('[IPFS Node Info] Error:', error.message);
      throw new Error(`Failed to get IPFS node info: ${error.message}`);
    }
  }),

  // List pinned files
  listPinnedFiles: protectedProcedure.query(async () => {
    try {
      const response = await fetch(`${IPFS_API_URL}/api/v0/pin/ls`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error(`Failed to list pinned files: ${response.status}`);
      }

      const data = (await response.json()) as any;
      const pinnedFiles = Object.entries(data.Keys || {}).map(([cid, info]: any) => ({
        cid,
        type: info.Type,
      }));

      return {
        success: true,
        pinnedFiles,
        count: pinnedFiles.length,
      };
    } catch (error: any) {
      console.error('[IPFS List Pinned] Error:', error.message);
      throw new Error(`Failed to list pinned files: ${error.message}`);
    }
  }),

  // Get repository stats
  getRepoStats: publicProcedure.query(async () => {
    try {
      const response = await fetch(`${IPFS_API_URL}/api/v0/repo/stat`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error(`Failed to get repo stats: ${response.status}`);
      }

      const data = (await response.json()) as any;

      return {
        success: true,
        numObjects: data.NumObjects,
        repoSize: data.RepoSize,
        storageMax: data.StorageMax,
        repoPath: data.RepoPath,
      };
    } catch (error: any) {
      console.error('[IPFS Repo Stats] Error:', error.message);
      throw new Error(`Failed to get repo stats: ${error.message}`);
    }
  }),
});
