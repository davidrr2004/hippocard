import { api } from './api';

export const PRESCRIPTION_NFT_ABI = [
  {
    inputs: [
      { internalType: 'address', name: 'patient', type: 'address' },
      { internalType: 'string', name: 'medication', type: 'string' },
      { internalType: 'string', name: 'dosage', type: 'string' },
    ],
    name: 'mintPrescription',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'uint256', name: 'tokenId', type: 'uint256' }],
    name: 'dispensePrescription',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'uint256', name: 'tokenId', type: 'uint256' }],
    name: 'getPrescriptionDetails',
    outputs: [
      { internalType: 'string', name: 'medication', type: 'string' },
      { internalType: 'string', name: 'dosage', type: 'string' },
      { internalType: 'bool', name: 'isActive', type: 'bool' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
] as const;

export const POLYGON_AMOY_CHAIN = {
  chainId: '0x13882',
  chainName: 'Polygon Amoy Testnet',
  nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
  rpcUrls: ['https://rpc-amoy.polygon.technology'],
  blockExplorerUrls: ['https://amoy.polygonscan.com/'],
};

export const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '';

export async function mintPrescriptionViaBackend(
  patientAddress: string,
  medication: string,
  dosage: string
) {
  return api.blockchain.mint({ patientAddress, medication, dosage });
}

export async function dispensePrescriptionViaBackend(tokenId: string) {
  return api.blockchain.dispense(tokenId);
}

export async function getPrescriptionFromChain(tokenId: string) {
  return api.blockchain.getPrescription(tokenId);
}

export async function connectWallet(): Promise<string | null> {
  if (typeof window === 'undefined') return null;

  const ethereum = (window as Window & { ethereum?: {
    request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
    isMetaMask?: boolean;
  } }).ethereum;

  if (!ethereum) {
    alert('Please install MetaMask to use blockchain features');
    return null;
  }

  try {
    const accounts = await ethereum.request({ method: 'eth_requestAccounts' }) as string[];

    try {
      await ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [POLYGON_AMOY_CHAIN],
      });
    } catch {
      // chain may already be added
    }

    return accounts[0] || null;
  } catch (error) {
    console.error('Failed to connect wallet:', error);
    return null;
  }
}
