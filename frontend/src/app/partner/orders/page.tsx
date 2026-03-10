'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import DashboardHeader from '@/components/DashboardHeader';

interface Order {
  id: string;
  itemId: string;
  quantity: number;
  dateRange: {
    startDate: string;
    endDate: string;
  };
  customerId: string;
  partnerId: string;
  status: string;
  totalPrice: number;
  pickupAddress: string;
  dropoffAddress: string;
  createdAt: string;
  customerEmail?: string; // Will be fetched separately
}

interface Item {
  id: string;
  title: string;
  pricePerDay: number;
}

interface OrderWithDetails extends Order {
  item?: Item;
}

export default function PartnerOrders() {
  const { user, token, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<OrderWithDetails[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<OrderWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'confirmed' | 'cancelled'>('pending');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'partner')) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user && token && user.role === 'partner') {
      fetchOrders();
    }
  }, [user, token, filter]);

  useEffect(() => {
    applyFilters();
  }, [orders, filter, searchQuery]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const statusParam = filter === 'all' ? '' : `?status=${filter}`;
      const response = await fetch(`http://localhost:8080/api/v1/partner/orders${statusParam}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const ordersData: Order[] = await response.json();
        
        // Fetch item details for each order
        const ordersWithDetails = await Promise.all(
          ordersData.map(async (order) => {
            const itemRes = await fetch(`http://localhost:8080/api/v1/items/${order.itemId}`, {
              headers: { Authorization: `Bearer ${token}` },
            });

            const item = itemRes.ok ? await itemRes.json() : null;

            return {
              ...order,
              item,
            };
          })
        );

        setOrders(ordersWithDetails);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = orders;

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter((order) =>
        order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (order.customerEmail && order.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    setFilteredOrders(filtered);
  };

  const handleAcceptOrder = async (orderId: string) => {
    // Redirect to inventory page with order context
    router.push(`/partner/inventory?orderId=${orderId}`);
  };

  const calculatePlatformShare = (totalPrice: number) => {
    return (totalPrice * 0.3).toFixed(2); // 30% platform share
  };

  const calculatePartnerRevenue = (totalPrice: number) => {
    return (totalPrice * 0.7).toFixed(2); // 70% partner share
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <DashboardHeader currentDashboard="partner" />

      {/* Sidebar and Content */}
      <div className="max-w-7xl mx-auto flex">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-lg min-h-screen">
          <nav className="p-4">
            <ul className="space-y-2">
              <li>
                <Link
                  href="/partner"
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-blue-50 text-gray-700"
                >
                  <span className="text-xl">🏠</span>
                  <span>Dashboard</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/partner/orders"
                  className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 text-blue-600 font-semibold"
                >
                  <span className="text-xl">📋</span>
                  <span>Orders</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/partner/items"
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-blue-50 text-gray-700"
                >
                  <span className="text-xl">📦</span>
                  <span>Items</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/partner/inventory"
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-blue-50 text-gray-700"
                >
                  <span className="text-xl">📊</span>
                  <span>Inventory</span>
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Orders</h2>
        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            {/* Filter Dropdown */}
            <div className="flex items-center gap-2">
              <label className="text-gray-700 font-medium">Filter:</label>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="pending">Pending Orders</option>
                <option value="all">All Orders</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            {/* Search */}
            <div className="flex-1 max-w-md">
              <input
                type="text"
                placeholder="Search by Order ID, Customer Email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Orders Table */}
        {loading ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading orders...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-600">No orders found</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Order ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total Order Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Revenue (70%)
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Items
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Customer Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Pickup Address
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Drop-off Address
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
                        {order.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ${order.totalPrice.toFixed(2)}
                        <div className="text-xs text-gray-500">
                          Platform: ${calculatePlatformShare(order.totalPrice)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">
                        ${calculatePartnerRevenue(order.totalPrice)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        <div>{order.item?.title || 'Loading...'}</div>
                        <div className="text-xs text-gray-500">Qty: {order.quantity}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {order.customerEmail || 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                        {order.pickupAddress}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                        {order.dropoffAddress}
                        <div className="text-xs text-gray-500">
                          (within 50 mile radius)
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            order.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : order.status === 'confirmed'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {order.status === 'pending' && (
                          <button
                            onClick={() => handleAcceptOrder(order.id)}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition font-medium"
                          >
                            Check Inventory
                          </button>
                        )}
                        {order.status !== 'pending' && (
                          <span className="text-gray-400">No actions</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="text-gray-500 text-sm">Total Orders</div>
            <div className="text-2xl font-bold text-gray-900">{orders.length}</div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="text-gray-500 text-sm">Pending Orders</div>
            <div className="text-2xl font-bold text-yellow-600">
              {orders.filter((o) => o.status === 'pending').length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="text-gray-500 text-sm">Total Revenue (70%)</div>
            <div className="text-2xl font-bold text-green-600">
              $
              {orders
                .filter((o) => o.status === 'confirmed')
                .reduce((sum, o) => sum + parseFloat(calculatePartnerRevenue(o.totalPrice)), 0)
                .toFixed(2)}
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
