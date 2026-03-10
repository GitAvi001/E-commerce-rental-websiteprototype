'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function CheckoutSuccessPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (authLoading) return;
    
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, authLoading, router]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-primary text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-2xl font-bold">Cloud⛅Goods</h1>
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          {/* Success Icon */}
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">✓</span>
          </div>

          <h1 className="text-3xl font-bold text-gray-800 mb-4">Order Placed Successfully!</h1>
          
          <p className="text-lg text-gray-600 mb-8">
            Thank you for your order. Your rental request has been submitted and is now waiting for partner confirmation.
          </p>

          <div className="bg-blue-50 rounded-lg p-6 mb-8">
            <h2 className="font-semibold text-gray-800 mb-2">What happens next?</h2>
            <ul className="text-left text-gray-600 space-y-2">
              <li className="flex items-start space-x-2">
                <span className="text-primary font-bold">1.</span>
                <span>A partner will review your rental request</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-primary font-bold">2.</span>
                <span>You'll receive a confirmation email once approved</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-primary font-bold">3.</span>
                <span>Your items will be delivered on the scheduled date</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-primary font-bold">4.</span>
                <span>Free cancellation available before rental start date</span>
              </li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/orders"
              className="px-8 py-3 bg-primary hover:bg-primary-dark text-white font-semibold rounded-lg transition"
            >
              View My Orders
            </Link>
            <Link
              href="/home"
              className="px-8 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-lg transition"
            >
              Continue Shopping
            </Link>
          </div>

          <p className="text-sm text-gray-500 mt-8">
            Check your email for order confirmation and tracking details.
          </p>
        </div>
      </main>
    </div>
  );
}
