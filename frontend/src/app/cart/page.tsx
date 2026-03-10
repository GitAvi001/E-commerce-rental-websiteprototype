'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import Header from '@/components/Header';
import Link from 'next/link';

export default function CartPage() {
  const { isAuthenticated, user, isLoading: authLoading } = useAuth();
  const { cart, removeFromCart, updateQuantity } = useCart();
  const router = useRouter();

  const MAX_QUANTITY_PER_ITEM = 10;

  useEffect(() => {
    if (authLoading) return;
    
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
  }, [isAuthenticated, authLoading, router]);

  const handleQuantityUpdate = (itemId: string, newQuantity: number) => {
    if (newQuantity > MAX_QUANTITY_PER_ITEM) {
      alert('Ordering more than 10 items restricted for one order');
      return;
    }
    updateQuantity(itemId, newQuantity);
  };

  const calculateItemTotal = (cartItem: any) => {
    if (cartItem.dateRange) {
      const days = Math.ceil(
        (new Date(cartItem.dateRange.endDate).getTime() - new Date(cartItem.dateRange.startDate).getTime()) /
          (1000 * 60 * 60 * 24)
      );
      return cartItem.item.pricePerDay * cartItem.quantity * (days > 0 ? days : 1);
    }
    return 0;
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
                  className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 text-gray-700 rounded-lg"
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
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Your Cart</h2>

              {cart.items.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🛒</div>
                  <p className="text-gray-600 mb-2">
                    Your cart is empty.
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
                <div>
                  <p className="text-gray-600 mb-4">
                    You have {cart.items.length} item{cart.items.length > 1 ? 's' : ''} in your cart.
                  </p>

                  {/* Cart Items */}
                  <div className="space-y-4 mb-6">
                    {cart.items.map((cartItem) => (
                      <div
                        key={cartItem.id}
                        className="border rounded-lg p-4 flex items-center space-x-4"
                      >
                        <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center text-4xl">
                          {cartItem.item.imageUrl ? (
                            <img
                              src={cartItem.item.imageUrl}
                              alt={cartItem.item.title}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          ) : (
                            '📦'
                          )}
                        </div>

                        <div className="flex-1">
                          <h3 className="font-semibold text-lg text-gray-800 mb-1">
                            {cartItem.item.title}
                          </h3>
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <span>Qty: {cartItem.quantity}</span>
                            {cartItem.dateRange && (
                              <>
                                <span>•</span>
                                <span>
                                  {formatDate(cartItem.dateRange.startDate)} -{' '}
                                  {formatDate(cartItem.dateRange.endDate)}
                                </span>
                              </>
                            )}
                          </div>
                          <div className="mt-2">
                            <span className="text-xl font-bold text-primary">
                              ${calculateItemTotal(cartItem).toFixed(2)}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleQuantityUpdate(cartItem.id, cartItem.quantity - 1)}
                            disabled={cartItem.quantity <= 1}
                            className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            -
                          </button>
                          <span className="w-8 text-center font-semibold">{cartItem.quantity}</span>
                          <button
                            onClick={() => handleQuantityUpdate(cartItem.id, cartItem.quantity + 1)}
                            disabled={cartItem.quantity >= MAX_QUANTITY_PER_ITEM}
                            className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            +
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromCart(cartItem.id)}
                          className="text-red-600 hover:text-red-800 font-medium"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Cart Summary */}
                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-lg font-semibold text-gray-800">Total</span>
                      <span className="text-2xl font-bold text-primary">${cart.total.toFixed(2)}</span>
                    </div>

                    <Link
                      href="/checkout"
                      className="block w-full py-3 bg-secondary hover:bg-secondary-dark text-white text-center font-semibold rounded-lg transition"
                    >
                      Go to Checkout
                    </Link>
                  </div>
                </div>
              )}

              {/* Browse More Section */}
              {cart.items.length > 0 && (
                <div className="mt-8">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Start Borrowing</h3>
                  <Link
                    href="/home"
                    className="text-primary hover:text-primary-dark font-medium"
                  >
                    Browse all →
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
