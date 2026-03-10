'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { orderService } from '@/services/api';
import Header from '@/components/Header';

interface Order {
  id: string;
  itemId: string;
  quantity: number;
  dateRange: {
    startDate: string;
    endDate: string;
  };
  status: string;
  totalPrice: number;
  createdAt: string;
}

export default function OrdersPage() {
  const { isAuthenticated, user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    
    // Redirect role-specific users to their dashboards
    if (user?.role === 'partner') {
      router.push('/partner');
      return;
    }
    
    if (user?.role === 'admin') {
      router.push('/admin');
      return;
    }
    
    loadOrders();
  }, [isAuthenticated, authLoading, user, router]);

  const loadOrders = async () => {
    try {
      const data = await orderService.getMyOrders();
      // Filter only cancelled and completed orders for order history
      const historyOrders = (data || []).filter(
        (order: Order) => order.status === 'cancelled' || order.status === 'completed'
      );
      setOrders(historyOrders);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'Pending Confirmation';
      case 'confirmed':
        return 'Confirmed';
      case 'completed':
        return 'Completed';
      case 'cancelled':
        return 'Cancelled';
      default:
        return status;
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onSearch={() => {}} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Order History</h1>
          <p className="text-gray-600 mt-2">View your cancelled and completed orders</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="text-6xl mb-4">📦</div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">No orders yet</h2>
            <p className="text-gray-600 mb-6">Start renting equipment to see your orders here</p>
            <button
              onClick={() => router.push('/home')}
              className="bg-primary hover:bg-primary-dark text-white font-semibold py-3 px-6 rounded-lg transition"
            >
              Browse Products
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-lg shadow-md p-6"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg text-gray-800">
                        Order #{order.id.substring(order.id.length - 8)}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                        {getStatusLabel(order.status)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Order placed {formatDate(order.createdAt || new Date().toISOString())}
                    </p>
                  </div>
                </div>

                <div className="mb-4">
                  <h4 className="font-semibold text-gray-800 mb-1">Items</h4>
                  <p className="text-gray-700">{order.itemId || 'Item'}</p>
                  <p className="text-sm text-gray-600">Qty: {order.quantity}</p>
                </div>

                {order.status === 'cancelled' && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-600">
                      Order cancelled on {formatDate(order.createdAt || new Date().toISOString())}
                    </p>
                  </div>
                )}

                <div className="mb-4 pb-4 border-b">
                  <p className="text-2xl font-bold text-gray-900">
                    ${order.totalPrice?.toFixed(2) || '0.00'}
                  </p>
                  <p className="text-sm text-gray-600">
                    Paid online (With credit card)
                  </p>
                </div>

                <div className="flex gap-3">
                  <button className="flex-1 px-4 py-2 border border-blue-600 text-blue-600 rounded hover:bg-blue-50 transition">
                    Download receipt
                  </button>
                  <button 
                    onClick={() => router.push('/home')}
                    className="flex-1 px-4 py-2 border border-blue-600 text-blue-600 rounded hover:bg-blue-50 transition"
                  >
                    Order Again
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Removed the filter sidebar as it's not needed for order history */}
      </main>
    </div>
  );
}
