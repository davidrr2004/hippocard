const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

interface RequestOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, headers = {} } = options;

  const config: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  const token = typeof window !== 'undefined' ? localStorage.getItem('hippocard_token') : null;
  if (token) {
    (config.headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}

export interface User {
  uid: string;
  email: string;
  userType: string;
  name?: string;
  age?: number;
  gender?: string;
  bloodGroup?: string;
  walletAddress?: string;
  aadhar?: string;
  state?: string;
  city?: string;
  pincode?: string;
}

export interface AuthResponse {
  message: string;
  user?: User;
  token?: string;
}

export interface MedicalHistory {
  id: string;
  patientUid: string;
  date: string;
  diagnosis: string;
  symptoms: string[];
  notes: string;
  doctor: string;
  severity: string;
}

export interface Medicine {
  name: string;
  dosage: string;
  duration: string;
}

export interface Prescription {
  id: string;
  patientUid: string;
  date: string;
  medicines: Medicine[];
  isActive: boolean;
  tokenId?: string;
  doctorUid?: string;
}

export interface BlockchainResponse {
  message: string;
  tokenId?: string;
  txHash?: string;
}

export const api = {
  auth: {
    register: (data: {
      email: string;
      password: string;
      confirmPassword: string;
      userType: string;
      aadhar?: string;
      state?: string;
      city?: string;
      pincode?: string;
      name?: string;
    }) => request<AuthResponse>('/api/auth/register', { method: 'POST', body: data }),

    login: (data: {
      email: string;
      password: string;
      userType: string;
      uid?: string;
    }) => request<AuthResponse>('/api/auth/login', { method: 'POST', body: data }),
  },

  patients: {
    get: (uid: string) => request<User>(`/api/patients/${uid}`),

    getHistory: (uid: string) => request<MedicalHistory[]>(`/api/patients/${uid}/history`),

    addHistory: (uid: string, data: Omit<MedicalHistory, 'id' | 'patientUid'>) =>
      request<MedicalHistory>(`/api/patients/${uid}/history`, { method: 'POST', body: data }),

    getPrescriptions: (uid: string) => request<Prescription[]>(`/api/patients/${uid}/prescriptions`),

    addPrescription: (uid: string, data: Omit<Prescription, 'id' | 'patientUid'>) =>
      request<Prescription>(`/api/patients/${uid}/prescriptions`, { method: 'POST', body: data }),
  },

  blockchain: {
    mint: (data: { patientAddress: string; medication: string; dosage: string }) =>
      request<BlockchainResponse>('/api/blockchain/mint', { method: 'POST', body: data }),

    dispense: (tokenId: string) =>
      request<BlockchainResponse>('/api/blockchain/dispense', { method: 'POST', body: { tokenId } }),

    getPrescription: (tokenId: string) =>
      request<{ tokenId: string; medication: string; dosage: string; isActive: boolean }>(
        `/api/blockchain/prescription/${tokenId}`
      ),
  },
};
