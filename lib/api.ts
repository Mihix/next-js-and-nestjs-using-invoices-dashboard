import axios from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

export const API_ORIGIN = (() => {
  try {
    return new URL(BASE_URL).origin;
  } catch {
    return BASE_URL.replace(/\/api\/?$/, '');
  }
})();

const apiClient = axios.create({
  baseURL: BASE_URL,
});

apiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
});

export interface Product {
  id: number;
  name: string;
  description: string;
  image: string;
  price: number;
}

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  photoUrl?: string | null;
}

export interface AuthResponse {
  token: string;
  user: SessionUser;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface UpdateProfileInput {
  name?: string;
  email?: string;
  currentPassword?: string;
  newPassword?: string;
}

export interface UpdateProfileResponse {
  user: SessionUser;
}

export type InvoiceStatus = 'DRAFT' | 'OPEN' | 'PAID' | 'OVERDUE';

export interface Invoice {
  id: number;
  invoiceNumber: string;
  customerName: string;
  amount: number;
  status: InvoiceStatus;
  invoiceDate: string;
  dueDate: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceInput {
  invoiceNumber: string;
  customerName: string;
  amount: number;
  status: InvoiceStatus;
  invoiceDate: string;
  dueDate: string;
  notes?: string;
}

export interface InvoiceSummary {
  count: number;
  totalAmount: number;
  openAmount: number;
  draftAmount: number;
  paidCount: number;
  overdueCount: number;
}

export async function getProducts(): Promise<Product[]> {
  const response = await apiClient.get<Product[]>('/api/products/frontend');
  return response.data;
}

export async function registerUser(input: RegisterInput): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>('/api/auth/register', input);
  return response.data;
}

export async function loginUser(input: LoginInput): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>('/api/auth/login', input);
  return response.data;
}

export async function getMe(): Promise<SessionUser> {
  const response = await apiClient.get<SessionUser>('/api/auth/me');
  return response.data;
}

export async function updateProfile(input: UpdateProfileInput): Promise<UpdateProfileResponse> {
  const response = await apiClient.patch<UpdateProfileResponse>('/api/auth/profile', input);
  return response.data;
}

export async function uploadProfilePhoto(file: File): Promise<UpdateProfileResponse> {
  const formData = new FormData();
  formData.append('photo', file);

  const response = await apiClient.post<UpdateProfileResponse>('/api/auth/profile/photo', formData);

  return response.data;
}

export async function getInvoices(params?: {
  status?: InvoiceStatus;
  search?: string;
}): Promise<Invoice[]> {
  const response = await apiClient.get<Invoice[]>('/api/invoices', { params });
  return response.data;
}

export async function getInvoiceSummary(): Promise<InvoiceSummary> {
  const response = await apiClient.get<InvoiceSummary>('/api/invoices/summary');
  return response.data;
}

export async function createInvoice(input: InvoiceInput): Promise<Invoice> {
  const response = await apiClient.post<Invoice>('/api/invoices', input);
  return response.data;
}

export async function updateInvoice(id: number, input: Partial<InvoiceInput>): Promise<Invoice> {
  const response = await apiClient.patch<Invoice>(`/api/invoices/${id}`, input);
  return response.data;
}

export async function deleteInvoice(id: number): Promise<{ success: boolean }> {
  const response = await apiClient.delete<{ success: boolean }>(`/api/invoices/${id}`);
  return response.data;
}
