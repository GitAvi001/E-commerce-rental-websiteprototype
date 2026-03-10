'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, Cart } from '@/types/cart';
import { Item } from '@/types';

interface CartContextType {
  cart: Cart;
  addToCart: (item: Item, quantity: number, dateRange?: { startDate: string; endDate: string }) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getCartItemCount: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart>({ items: [], total: 0 });
  const [isInitialized, setIsInitialized] = useState(false);
  const MAX_QUANTITY_PER_ITEM = 10;

  useEffect(() => {
    // Load cart from localStorage on mount
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (error) {
        console.error('Failed to parse cart from localStorage:', error);
      }
    }
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    // Save cart to localStorage only after initialization
    if (isInitialized) {
      localStorage.setItem('cart', JSON.stringify(cart));
    }
  }, [cart, isInitialized]);

  const addToCart = (item: Item, quantity: number, dateRange?: { startDate: string; endDate: string }) => {
    // Enforce max quantity limit
    if (quantity > MAX_QUANTITY_PER_ITEM) {
      console.warn(`Quantity ${quantity} exceeds maximum allowed ${MAX_QUANTITY_PER_ITEM}. Setting to maximum.`);
      quantity = MAX_QUANTITY_PER_ITEM;
    }
    
    setCart((prevCart) => {
      const existingItemIndex = prevCart.items.findIndex((cartItem) => cartItem.item.id === item.id);

      if (existingItemIndex > -1) {
        // Update existing item
        const updatedItems = [...prevCart.items];
        updatedItems[existingItemIndex] = {
          ...updatedItems[existingItemIndex],
          quantity,
          dateRange,
        };
        return {
          items: updatedItems,
          total: calculateTotal(updatedItems),
        };
      } else {
        // Add new item
        const newItem: CartItem = {
          id: item.id,
          item,
          quantity,
          dateRange,
        };
        const updatedItems = [...prevCart.items, newItem];
        return {
          items: updatedItems,
          total: calculateTotal(updatedItems),
        };
      }
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart((prevCart) => {
      const updatedItems = prevCart.items.filter((cartItem) => cartItem.item.id !== itemId);
      return {
        items: updatedItems,
        total: calculateTotal(updatedItems),
      };
    });
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    // Enforce max quantity limit
    if (quantity > MAX_QUANTITY_PER_ITEM) {
      console.warn(`Quantity ${quantity} exceeds maximum allowed ${MAX_QUANTITY_PER_ITEM}. Setting to maximum.`);
      quantity = MAX_QUANTITY_PER_ITEM;
    }
    
    setCart((prevCart) => {
      const updatedItems = prevCart.items.map((cartItem) =>
        cartItem.item.id === itemId ? { ...cartItem, quantity } : cartItem
      );
      return {
        items: updatedItems,
        total: calculateTotal(updatedItems),
      };
    });
  };

  const clearCart = () => {
    setCart({ items: [], total: 0 });
    localStorage.removeItem('cart');
  };

  const getCartTotal = () => cart.total;

  const getCartItemCount = () => cart.items.reduce((total, item) => total + item.quantity, 0);

  const calculateTotal = (items: CartItem[]): number => {
    return items.reduce((total, cartItem) => {
      const { item, quantity, dateRange } = cartItem;
      if (dateRange) {
        const days = Math.ceil(
          (new Date(dateRange.endDate).getTime() - new Date(dateRange.startDate).getTime()) /
            (1000 * 60 * 60 * 24)
        );
        return total + item.pricePerDay * quantity * (days > 0 ? days : 1);
      }
      return total;
    }, 0);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getCartTotal,
        getCartItemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
