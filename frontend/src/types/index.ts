// Types based on the database schema provided
export interface User {
  id: string;
  name: string;
  email: string;
  address?: string;
  city?: string;
  role: 'customer' | 'partner' | 'admin';
}

export interface Item {
  id: string;
  title: string;
  description: string;
  quantity: number;
  ratings: number;
  category: string;
  pricePerDay: number;
  imageUrl?: string;
}

export interface Order {
  id: string;
  itemId: string;
  quantity: number;
  dateRange: {
    startDate: string;
    endDate: string;
  };
  customerId: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  totalPrice: number;
}

export interface Partner {
  id: string;
  items: string[];
  quantity: number;
  city: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}
