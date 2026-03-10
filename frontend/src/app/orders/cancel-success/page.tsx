'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Header from '@/components/Header';
import Link from 'next/link';

export default function CancelSuccessPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('id');

  useEffect(() => {
    if (authLoading) return;
    
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    
    if (!orderId) {
      router.push('/orders');
    }
  }, [isAuthenticated, authLoading, orderId, router]);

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

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          {/* Success Icon */}
          <div className="mb-6 flex justify-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
              <svg
                className="w-12 h-12 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
          </div>

          {/* Success Message */}
          <h1 className="text-2xl font-bold text-gray-800 mb-4">
            Successfully cancelled the order.
          </h1>

          <p className="text-gray-600 mb-8">
            We're sorry to see you cancel your order. If you have any questions,
            please contact our support team.
          </p>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Link
              href="/orders"
              className="block w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition"
            >
              View My Orders
            </Link>
            
            <Link
              href="/home"
              className="block w-full bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold py-3 px-6 rounded-lg transition"
            >
              Continue Shopping
            </Link>
          </div>

          {/* Support Info */}
          <div className="mt-8 pt-8 border-t text-sm text-gray-600">
            <p className="mb-2">Need help?</p>
            <div className="space-y-1">
              <p>
                Email:{' '}
                <a
                  href="mailto:support@cloudofgoods.com"
                  className="text-blue-600 hover:underline"
                >
                  support@cloudofgoods.com
                </a>
              </p>
              <p>
                Phone:{' '}
                <a
                  href="tel:+14075415103"
                  className="text-blue-600 hover:underline"
                >
                  +1 (407) 541-5103
                </a>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
