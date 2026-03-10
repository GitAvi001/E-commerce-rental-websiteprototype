'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Header from '@/components/Header';
import Link from 'next/link';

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

export default function CancelOrderPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('id');
  
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedReason, setSelectedReason] = useState('');
  const [otherReason, setOtherReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const cancellationReasons = [
    'Unable to schedule delivery',
    'Medical emergency',
    'Plans cancelled',
    'Duplicate order',
    'Found a different service provider',
    'Delivery agent requested',
    'Other'
  ];

  useEffect(() => {
    if (authLoading) return;
    
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    
    if (!orderId) {
      router.push('/orders');
      return;
    }
    
    loadOrder();
  }, [isAuthenticated, authLoading, orderId, router]);

  const loadOrder = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8080/api/v1/orders/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const orders = await response.json();
        const foundOrder = orders.find((o: Order) => o.id === orderId);
        if (foundOrder) {
          setOrder(foundOrder);
        } else {
          router.push('/orders');
        }
      }
    } catch (error) {
      console.error('Failed to load order:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelClick = () => {
    if (!selectedReason) {
      alert('Please select a cancellation reason');
      return;
    }
    if (selectedReason === 'Other' && !otherReason.trim()) {
      alert('Please provide a reason for cancellation');
      return;
    }
    setShowConfirmModal(true);
  };

  const handleConfirmCancellation = async () => {
    setCancelling(true);
    try {
      const token = localStorage.getItem('token');
      const reason = selectedReason === 'Other' ? otherReason : selectedReason;
      
      const response = await fetch(`http://localhost:8080/api/v1/orders/${orderId}/cancel`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ reason })
      });

      if (response.ok) {
        router.push(`/orders/cancel-success?id=${orderId}`);
      } else {
        alert('Failed to cancel order. Please try again.');
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert('Failed to cancel order. Please try again.');
    } finally {
      setCancelling(false);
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

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onSearch={() => {}} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href="/orders"
          className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-6"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Active orders
        </Link>

        <div className="bg-white rounded-lg shadow-md p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">Cancel order</h1>

          {/* Order Info */}
          <div className="mb-8 pb-6 border-b">
            <div className="flex items-center space-x-4 mb-4">
              <span className="text-lg font-semibold">Order #{order.id.slice(0, 8)}</span>
              <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
                {order.status === 'pending' ? 'Pending Confirmation' : order.status}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Order total</p>
                <p className="font-semibold text-lg">${order.totalPrice.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-gray-500">Order placed</p>
                <p className="font-semibold">{formatDate(order.createdAt)}</p>
              </div>
              <div>
                <p className="text-gray-500">Quantity</p>
                <p className="font-semibold">{order.quantity} item(s)</p>
              </div>
            </div>
          </div>

          {/* Cancellation Policy Notice */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 mb-6">
            <p className="text-gray-700 mb-4">
              We understand that things happen and some times the plans gets canceled. You can submit the cancellation request and our
              Customer Happiness team will attend to it as soon as possible. Please note that all refunds are subject to our{' '}
              <Link href="/cancellation-policy" className="text-blue-600 hover:underline">
                cancellation policy
              </Link>
              . If you have any questions or concerns, please call{' '}
              <a href="tel:+14075415103" className="text-blue-600 hover:underline">
                +1(407) 541-5103
              </a>
              {' '}or email{' '}
              <a href="mailto:test@cloudofgoods.com" className="text-blue-600 hover:underline">
                test@cloudofgoods.com
              </a>
              .
            </p>
            
            <p className="text-gray-700 mb-2">
              Cloud of Goods trusts our community. If you need to cancel your order, we know it's for a good reason. To be as flexible as we can,
              our policy defines 3 distinct cancellation scenarios:
            </p>

            <div className="space-y-4 mt-4">
              <div>
                <p className="font-semibold text-gray-800">1. For orders where the rental start date is at least two days ahead of the order placement date:</p>
                <p className="text-gray-600 text-sm ml-4">
                  If you cancel your order by 08 am (or the delivery address) on the{' '}
                  <span className="font-semibold">day before the rental start date</span>, you will be fully refunded. No refunds will be given for cancellations made after 08 am on the day before the rental start date.
                </p>
              </div>

              <div>
                <p className="font-semibold text-gray-800">2. For orders where the rental start date is only one day ahead of the order placement date:</p>
                <p className="text-gray-600 text-sm ml-4">
                  If you cancel your order by 12 am (or the delivery address) on the{' '}
                  <span className="font-semibold">day before the rental start date</span>, you will be fully refunded. No refunds will be given for cancellations made after 12 am on the rental start date.
                </p>
              </div>

              <div>
                <p className="font-semibold text-gray-800">3. For orders where the rental start date is on the same day as the order placement date:</p>
                <p className="text-gray-600 text-sm ml-4">
                  If you cancel your order{' '}
                  <span className="font-semibold">within 1 hour of placing the order</span>, you will be fully refunded. No refunds will be given for cancellations made after 1 hour of placing your order.
                </p>
              </div>
            </div>
          </div>

          {/* Cancellation Reason Selection */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-800 mb-3">
              Why are you canceling your order?*
            </label>
            <select
              value={selectedReason}
              onChange={(e) => setSelectedReason(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select reason</option>
              {cancellationReasons.map((reason) => (
                <option key={reason} value={reason}>
                  {reason}
                </option>
              ))}
            </select>
          </div>

          {/* Other Reason Text Area */}
          {selectedReason === 'Other' && (
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-800 mb-3">
                
              </label>
              <textarea
                value={otherReason}
                onChange={(e) => setOtherReason(e.target.value)}
                placeholder="Please provide a reason for cancellation"
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
            </div>
          )}

          {/* Cancel Button */}
          <button
            onClick={handleCancelClick}
            disabled={!selectedReason || cancelling}
            className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-4 px-6 rounded-lg transition"
          >
            {cancelling ? 'Cancelling...' : 'Cancel order'}
          </button>
        </div>
      </main>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold text-gray-800">Confirm order cancellation</h2>
              <button
                onClick={() => setShowConfirmModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <p className="text-gray-600 mb-6">
              When you cancel the order the refund will be based on our cancellation policy which you can find{' '}
              <Link href="/cancellation-policy" className="text-blue-600 hover:underline">
                here
              </Link>
              {' '}if you need any additional support please reach out to:
            </p>
            
            <p className="text-gray-800 mb-6">
              <a href="mailto:info@cloudofgoods.com" className="text-blue-600 hover:underline">
                info@cloudofgoods.com
              </a>
            </p>

            <div className="flex flex-col gap-3">
              <button
                onClick={handleConfirmCancellation}
                disabled={cancelling}
                className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-semibold py-3 px-6 rounded-lg transition"
              >
                {cancelling ? 'Cancelling...' : 'Confirm cancellation'}
              </button>
              <button
                onClick={() => setShowConfirmModal(false)}
                disabled={cancelling}
                className="w-full bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold py-3 px-6 rounded-lg transition"
              >
                No I don't want to cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
