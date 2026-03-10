'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { orderService } from '@/services/api';
import Header from '@/components/Header';
import Link from 'next/link';

interface Order {
  id: string;
  itemId: string;
  itemName: string;
  quantity: number;
  dateRange: {
    startDate: string;
    endDate: string;
  };
  status: string;
  totalPrice: number;
  createdAt: string;
}

export default function ActiveOrdersPage() {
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
    loadOrders();
  }, [isAuthenticated, authLoading, router]);

  const loadOrders = async () => {
    try {
      const data = await orderService.getMyOrders();
      // Filter only pending orders for active orders page
      const pendingOrders = (data || []).filter((order: Order) => order.status === 'pending');
      setOrders(pendingOrders);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onSearch={() => {}} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* User Dashboard Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-white text-2xl font-bold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">{user?.name}</h1>
              <p className="text-gray-600">Welcome to your dashboard</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-4">
              <nav className="space-y-2">
                <Link
                  href="/active-orders"
                  className="flex items-center justify-between px-4 py-3 bg-blue-50 text-primary font-medium rounded-lg"
                >
                  <span>Active orders</span>
                  <span>›</span>
                </Link>
                <Link
                  href="/orders"
                  className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 text-gray-700 rounded-lg"
                >
                  <span>Order history</span>
                  <span>›</span>
                </Link>
                <Link
                  href="/account"
                  className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 text-gray-700 rounded-lg"
                >
                  <span>Account settings</span>
                  <span>›</span>
                </Link>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Active orders</h2>

              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📦</div>
                  <p className="text-gray-600 mb-2">
                    You have no active orders at the moment.
                  </p>
                  <h3 className="text-xl font-bold text-gray-800 mt-6 mb-4">Start Borrowing</h3>
                  <Link
                    href="/home"
                    className="inline-block px-6 py-3 bg-primary hover:bg-primary-dark text-white font-semibold rounded-lg transition"
                  >
                    Browse all
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="border rounded-lg p-6 hover:shadow-md transition"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-lg text-gray-800">
                              Order #{order.id.substring(order.id.length - 8)}
                            </h3>
                            <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
                              Pending
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">
                            Order placed {formatDate(order.createdAt)}
                          </p>
                        </div>
                      </div>

                      <div className="mb-4">
                        <h4 className="font-semibold text-gray-800 mb-1">Items</h4>
                        <p className="text-gray-700">{order.itemName || 'Item'}</p>
                        <p className="text-sm text-gray-600">Qty: {order.quantity}</p>
                      </div>

                      <div className="mb-4">
                        <p className="text-2xl font-bold text-gray-900">
                          ${order.totalPrice?.toFixed(2) || '0.00'}
                        </p>
                        <p className="text-sm text-gray-600">
                          Paid online (With credit card)
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
