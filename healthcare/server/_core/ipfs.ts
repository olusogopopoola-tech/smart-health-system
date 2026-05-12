import FormData from "form-data";
import fetch from "node-fetch";

const IPFS_HOST = process.env.IPFS_HOST || "5.189.152.130";
const IPFS_PORT = process.env.IPFS_PORT || "5001";
const IPFS_PROTOCOL = process.env.IPFS_PROTOCOL || "http";
const IPFS_API_URL = `${IPFS_PROTOCOL}://${IPFS_HOST}:${IPFS_PORT}`;
const DEFAULT_GATEWAY_URL = "https://gateway.pinata.cloud/ipfs";

async function add(content: string, fileName = "health-data.txt") {
  const form = new FormData();
  form.append("file", Buffer.from(content, "utf-8"), {
    filename: fileName,
    contentType: "text/plain",
  });

  const response = await fetch(`${IPFS_API_URL}/api/v0/add?progress=false`, {
    method: "POST",
    body: form as any,
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`IPFS upload failed: ${response.status} ${detail}`);
  }

  return (await response.json()) as { Hash: string; Name: string; Size: string };
}

function getGatewayUrl(cid: string) {
  return `${DEFAULT_GATEWAY_URL}/${cid}`;
}

export const ipfs = {
  add,
  getGatewayUrl,
};
