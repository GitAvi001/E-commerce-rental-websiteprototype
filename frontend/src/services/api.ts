import axios from 'axios';
import { AuthResponse, LoginRequest, Item } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: `${API_URL}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth Service - handles authentication
export const authService = {
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
    return response.data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout');
  },
};

// Product/Item Service - handles product operations
export const productService = {
  getAll: async (): Promise<Item[]> => {
    const response = await apiClient.get<Item[]>('/items');
    return response.data;
  },

  getById: async (id: string): Promise<Item> => {
    const response = await apiClient.get<Item>(`/items/${id}`);
    return response.data;
  },

  getByCategory: async (category: string): Promise<Item[]> => {
    const response = await apiClient.get<Item[]>(`/items/category/${category}`);
    return response.data;
  },

  search: async (query: string): Promise<Item[]> => {
    const response = await apiClient.get<Item[]>(`/items/search?q=${query}`);
    return response.data;
  },
};

// Order Service - handles order operations
export const orderService = {
  create: async (orderData: {
    itemId: string;
    quantity: number;
    dateRange: { startDate: string; endDate: string };
    pickupAddress: string;
    dropoffAddress: string;
  }) => {
    const response = await apiClient.post('/orders', orderData);
    return response.data;
  },

  getMyOrders: async () => {
    const response = await apiClient.get('/orders/me');
    return response.data;
  },

  cancelOrder: async (orderId: string, reason: string) => {
    const response = await apiClient.put(`/orders/${orderId}/cancel`, { reason });
    return response.data;
  },
};

export default apiClient;
