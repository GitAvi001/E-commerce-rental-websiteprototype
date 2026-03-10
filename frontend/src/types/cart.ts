import { Item } from './index';

// Cart management types
export interface CartItem {
  id: string;
  item: Item;
  quantity: number;
  dateRange?: {
    startDate: string;
    endDate: string;
  };
}

export interface Cart {
  items: CartItem[];
  total: number;
}

// Checkout types
export interface CheckoutStep1Data {
  rentalPeriod: {
    startDate: string;
    endDate: string;
  };
  deliveryLocation: string;
}

export interface CheckoutStep2Data {
  deliveryTime: string;
  pickupTime: string;
  mobileNumber: string;
  notes?: string;
  useSameAddress: boolean;
}

export interface CheckoutData extends CheckoutStep1Data, CheckoutStep2Data {
  items: CartItem[];
  totalAmount: number;
}

export interface PaymentDetails {
  cardNumber: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
  cardholderName: string;
}
