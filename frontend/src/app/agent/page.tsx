'use client';

import { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import DashboardHeader from '@/components/DashboardHeader';

export default function AgentDashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'partner')) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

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
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-lg min-h-screen flex-shrink-0">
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
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-blue-50 text-gray-700"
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
        <div className="flex-1 p-8 overflow-x-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Welcome {user.name} !</h2>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-gray-600 text-sm font-medium mb-2">Orders</h3>
              <div className="flex items-baseline gap-2">
                <p className="text-3xl font-bold text-gray-900">0</p>
                <p className="text-sm text-gray-500">Total orders</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-gray-600 text-sm font-medium mb-2">Revenue</h3>
              <div className="flex items-baseline gap-2">
                <p className="text-3xl font-bold text-gray-900">$0.00</p>
                <p className="text-sm text-gray-500">All time</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-gray-600 text-sm font-medium mb-2">Damage Waiver</h3>
              <div className="flex items-baseline gap-2">
                <p className="text-3xl font-bold text-gray-900">$0.00</p>
                <p className="text-sm text-gray-500">All time</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-gray-600 text-sm font-medium mb-2">COG Shares</h3>
              <div className="flex items-baseline gap-2">
                <p className="text-3xl font-bold text-gray-900">0</p>
                <p className="text-sm text-gray-500">All time</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
