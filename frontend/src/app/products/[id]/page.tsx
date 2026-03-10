'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { productService } from '@/services/api';
import { Item } from '@/types';
import Header from '@/components/Header';

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { addToCart } = useCart();
  const router = useRouter();
  const [item, setItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [quantityError, setQuantityError] = useState<string>('');
  
  // Generate static counts once per product ID
  const deliveryCount = useMemo(() => Math.floor(Math.random() * 50000) + 10000, [params.id]);
  const ratingCount = useMemo(() => Math.floor(Math.random() * 1000) + 100, [params.id]);

  useEffect(() => {
    if (authLoading) return;
    
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    loadProduct();
  }, [params.id, isAuthenticated, authLoading, router]);

  const loadProduct = async () => {
    try {
      const data = await productService.getById(params.id);
      setItem(data);
    } catch (error) {
      console.error('Failed to load product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (quantity > 10) {
      setQuantityError('Ordering more than 10 items restricted for one order');
      return;
    }
    
    if (!item) return;
    
    // Add item to cart
    addToCart(item, quantity);
    
    // Redirect to checkout page with item details
    router.push(`/checkout?itemId=${params.id}&quantity=${quantity}`);
  };

  const handleQuantityChange = (newQuantity: number) => {
    const validQuantity = Math.max(1, Math.min(item?.quantity || 1, newQuantity));
    setQuantity(validQuantity);
    
    if (validQuantity > 10) {
      setQuantityError('Ordering more than 10 items restricted for one order');
    } else {
      setQuantityError('');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header onSearch={() => {}} />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header onSearch={() => {}} />
        <div className="max-w-7xl mx-auto px-4 py-12">
          <p className="text-center text-gray-600">Product not found</p>
        </div>
      </div>
    );
  }

  // Mock reviews data
  const mockReviews = [
    {
      id: 1,
      author: "Sarah Johnson",
      location: "Orlando, FL",
      rating: 5,
      date: "1 month ago",
      text: "Excellent product! Very easy to use and the delivery was prompt. Highly recommend for anyone looking for quality rental equipment.",
      avatar: "SJ"
    },
    {
      id: 2,
      author: "Michael Chen",
      location: "Tampa, FL",
      rating: 4,
      date: "2 weeks ago",
      text: "Great experience overall. The equipment was in perfect condition and customer service was very helpful.",
      avatar: "MC"
    },
    {
      id: 3,
      author: "Emily Rodriguez",
      location: "Miami, FL",
      rating: 5,
      date: "3 days ago",
      text: "Perfect for our vacation! The pickup and drop-off process was seamless. Will definitely rent again.",
      avatar: "ER"
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      <Header onSearch={() => {}} />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => router.back()}
          className="mb-6 text-blue-600 hover:text-blue-800 font-medium flex items-center"
        >
          ← Back to listings
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left Column - Image */}
          <div>
            <div className="bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg aspect-square flex items-center justify-center mb-6">
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover rounded-lg"
                />
              ) : (
                <div className="text-9xl">📦</div>
              )}
            </div>

            {/* Product Title - Below Image */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-3">{item.title}</h1>
              <p className="text-sm text-gray-600 mb-4">
                Pricing depends on duration & destination. <span className="text-blue-600 cursor-pointer">See price in checkout.</span>
              </p>
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-center mb-2">
                    <span className="text-yellow-500 text-xl">★</span>
                    <span className="text-2xl font-bold ml-1">{item.ratings.toFixed(1)}</span>
                  </div>
                  <p className="text-xs text-gray-600">{ratingCount} Ratings</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold mb-2">{deliveryCount}</div>
                  <p className="text-xs text-gray-600">Delivered</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold mb-2">{item.quantity}</div>
                  <p className="text-xs text-gray-600">Available</p>
                </div>
              </div>
            </div>

            {/* Features List */}
            <div className="mb-8 space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-blue-600">✓</span>
                <span className="text-gray-700">Popular {item.category} rental option for travelers</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-blue-600">✓</span>
                <span className="text-gray-700">Best price guaranteed</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-blue-600">✓</span>
                <span className="text-gray-700">Easy online reservations</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-blue-600">✓</span>
                <span className="text-gray-700">Five star customer support</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-blue-600">✓</span>
                <span className="text-gray-700">Delivered to wherever you are</span>
              </div>
            </div>

            {/* Description Section */}
            <div className="mb-8">
              <h2 className="text-lg font-bold text-gray-900 mb-3">Description</h2>
              <p className="text-gray-700 leading-relaxed">{item.description}</p>
            </div>
          </div>

          {/* Right Column - Booking Panel */}
          <div>
            <div className="bg-white border border-gray-200 rounded-lg p-6 sticky top-4 shadow-lg">
              {/* Quantity Error Message */}
              {quantityError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-700 font-medium">{quantityError}</p>
                </div>
              )}
              
              <div className="flex items-center gap-2 mb-6">
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => handleQuantityChange(parseInt(e.target.value) || 1)}
                  min="1"
                  max={Math.min(item.quantity, 10)}
                  className={`w-16 px-3 py-2 border rounded text-center ${
                    quantityError ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => handleQuantityChange(quantity - 1)}
                    className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded border border-gray-300 font-bold text-gray-700"
                  >
                    -
                  </button>
                  <button
                    onClick={() => handleQuantityChange(quantity + 1)}
                    disabled={quantity >= 10 || quantity >= item.quantity}
                    className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded border border-gray-300 font-bold text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={!!quantityError}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-lg transition mb-4 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Book Now
              </button>

              <p className="text-xs text-gray-600 text-center mb-6">
                Free cancellation before rental start date
              </p>

              <div className="space-y-4 pt-4 border-t border-gray-200">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-full flex-shrink-0">
                    <span className="text-lg">✓</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Pay with Confidence</p>
                    <p className="text-sm text-gray-600">Quick, simple, and protected payments every time you book.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-full flex-shrink-0">
                    <span className="text-lg">📦</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Shop Risk-Free</p>
                    <p className="text-sm text-gray-600">Your order is fully supported from checkout to delivery.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-full flex-shrink-0">
                    <span className="text-lg">⭐</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Ready-to-Use Quality</p>
                    <p className="text-sm text-gray-600">Clean, tested equipment delivered in great condition.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-16 border-t pt-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Customer Reviews</h2>
          
          <div className="space-y-6">
            {mockReviews.map((review) => (
              <div key={review.id} className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                    {review.avatar}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-gray-900">{review.author}</h3>
                        <p className="text-sm text-gray-500">{review.location}</p>
                      </div>
                      <span className="text-sm text-gray-500">{review.date}</span>
                    </div>
                    <div className="flex items-center mb-3">
                      {[...Array(5)].map((_, i) => (
                        <span key={i} className={`text-lg ${i < review.rating ? 'text-yellow-500' : 'text-gray-300'}`}>
                          ★
                        </span>
                      ))}
                    </div>
                    <p className="text-gray-700">{review.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
