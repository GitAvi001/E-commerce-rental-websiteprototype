'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

export default function OrderSummaryPage() {
  const { isAuthenticated, user, isLoading: authLoading } = useAuth();
  const { clearCart } = useCart();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [step, setStep] = useState(1);
  const [damageWaiverAdded, setDamageWaiverAdded] = useState(false);
  const [riderHeight, setRiderHeight] = useState('');
  const [riderWeight, setRiderWeight] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Get order details from URL params (passed from checkout)
  const orderId = searchParams.get('orderId') || `#${Math.floor(Math.random() * 900000) + 100000}`;
  const itemName = searchParams.get('itemName') || 'Rental Item';
  const quantity = searchParams.get('quantity') || '1';
  const startDate = searchParams.get('startDate') || 'February 16, 2026';
  const endDate = searchParams.get('endDate') || 'February 16, 2026';
  const deliveryLocation = searchParams.get('location') || 'Orlando, FL, USA';
  const deliveryTime = searchParams.get('deliveryTime') || '08:00 am';
  const pickupTime = searchParams.get('pickupTime') || '09:00 am';
  const totalAmount = searchParams.get('total') || '86.00';
  const days = searchParams.get('days') || '1';

  useEffect(() => {
    if (authLoading) return;
    
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, authLoading, router]);

  const handleAddDamageWaiver = () => {
    setDamageWaiverAdded(true);
    setTimeout(() => {
      setStep(2);
    }, 1000);
  };

  const handleSubmitInformation = () => {
    setStep(3);
  };

  const handleFinalSubmit = () => {
    setSubmitting(true);
    setTimeout(() => {
      clearCart(); // Clear cart after successful order confirmation
      router.push('/checkout/success');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-primary text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Cloud⛅Goods</h1>
            <div className="flex items-center space-x-4">
              <a href="#" className="hover:text-gray-200">Scooters</a>
              <a href="#" className="hover:text-gray-200">Slingshot</a>
              <a href="#" className="hover:text-gray-200">Strollers</a>
              <a href="#" className="hover:text-gray-200">Wheelchairs</a>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm">{user?.name}</span>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            Your order is pending confirmation!
          </h1>
          <p className="text-gray-600 mb-8">
            While we're working on confirming your order, please complete the steps below
          </p>

          {/* Step 1: Add Damage Waiver */}
          <div className="border rounded-lg mb-4">
            <button
              onClick={() => setStep(step === 1 ? 0 : 1)}
              className="w-full flex items-center justify-between p-4 text-left"
            >
              <span className="font-semibold text-gray-800">1. Add damage waiver</span>
              <span className="text-gray-500">{step === 1 ? '−' : '+'}</span>
            </button>
            
            {step === 1 && (
              <div className="p-6 border-t">
                {damageWaiverAdded ? (
                  <div className="text-center py-8">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                      Successfully added the damage waiver
                    </h3>
                    <p className="text-gray-600">Enjoy your rental with a peace of mind</p>
                  </div>
                ) : (
                  <div>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                      <h3 className="font-semibold text-gray-800 mb-2">What is Damage Waiver?</h3>
                      <p className="text-sm text-gray-700 mb-3">
                        Our Damage Waiver is an optional protection that covers accidental damage to the equipment 
                        during your rental period. It provides peace of mind and protects you from additional fees 
                        in case of minor damages.
                      </p>
                      <ul className="text-sm text-gray-700 space-y-1 list-disc list-inside">
                        <li>Covers accidental damage up to $500</li>
                        <li>No deductible for minor damages</li>
                        <li>Valid for entire rental period</li>
                        <li>Does not cover theft or gross negligence</li>
                      </ul>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="font-semibold text-gray-800">Damage Waiver Fee</p>
                        <p className="text-sm text-gray-600">One-time fee for your rental period</p>
                      </div>
                      <p className="text-2xl font-bold text-primary">$15.00</p>
                    </div>

                    <button
                      onClick={handleAddDamageWaiver}
                      className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-3 px-6 rounded-lg transition"
                    >
                      Add Damage Waiver ($15.00)
                    </button>

                    <button
                      onClick={() => setStep(2)}
                      className="w-full mt-3 text-gray-600 hover:text-gray-800 text-sm"
                    >
                      Skip, I'll take the risk
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Step 2: Add Information */}
          <div className="border rounded-lg mb-4">
            <button
              onClick={() => setStep(step === 2 ? 0 : 2)}
              className="w-full flex items-center justify-between p-4 text-left"
            >
              <span className="font-semibold text-gray-800">2. Add information</span>
              <span className="text-gray-500">{step === 2 ? '−' : '+'}</span>
            </button>
            
            {step === 2 && (
              <div className="p-6 border-t">
                <p className="text-sm text-gray-600 mb-4">
                  To get the best rental experience, we highly recommend you provide this information
                </p>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rider height (ft-in)*
                    </label>
                    <select
                      value={riderHeight}
                      onChange={(e) => setRiderHeight(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                      <option value="">Height range</option>
                      <option value="4-0 to 4-5">4'0" - 4'5"</option>
                      <option value="4-6 to 5-0">4'6" - 5'0"</option>
                      <option value="5-0 to 5-5">5'0" - 5'5"</option>
                      <option value="5-6 to 6-0">5'6" - 6'0"</option>
                      <option value="6-0 to 6-5">6'0" - 6'5"</option>
                      <option value="6-6+">6'6"+</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rider weight (lbs)*
                    </label>
                    <select
                      value={riderWeight}
                      onChange={(e) => setRiderWeight(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                      <option value="">Weight range</option>
                      <option value="50-100">50 - 100 lbs</option>
                      <option value="100-150">100 - 150 lbs</option>
                      <option value="150-200">150 - 200 lbs</option>
                      <option value="200-250">200 - 250 lbs</option>
                      <option value="250-300">250 - 300 lbs</option>
                      <option value="300+">300+ lbs</option>
                    </select>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Special instructions (optional)
                  </label>
                  <textarea
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    placeholder="Anything else we should know?"
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <button
                  onClick={handleSubmitInformation}
                  className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-3 px-6 rounded-lg transition"
                >
                  Submit
                </button>
              </div>
            )}
          </div>

          {/* Step 3: Review Order Summary */}
          <div className="border rounded-lg mb-4">
            <button
              onClick={() => setStep(step === 3 ? 0 : 3)}
              className="w-full flex items-center justify-between p-4 text-left"
            >
              <span className="font-semibold text-gray-800">3. Review order summary</span>
              <span className="text-gray-500">{step === 3 ? '−' : '+'}</span>
            </button>
            
            {step === 3 && (
              <div className="p-6 border-t">
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-primary font-semibold">Order {orderId}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded">
                      Status: Pending confirmation
                    </span>
                    <span className="text-gray-600">ℹ️</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    We've also emailed you the order details. See your <a href="/orders" className="text-primary hover:underline">active orders</a>
                  </p>
                </div>

                <div className="border rounded-lg p-4 mb-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center">
                      <span className="text-3xl">📦</span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800">{itemName}</h3>
                      <p className="text-sm text-gray-600">Qty: {quantity}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                  <div>
                    <p className="text-gray-600">Rented from</p>
                    <p className="font-medium">{startDate}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">To</p>
                    <p className="font-medium">{endDate}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">For</p>
                    <p className="font-medium">{days} day</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Order total</p>
                    <p className="font-medium text-primary">${totalAmount}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                  <div>
                    <p className="text-gray-600">We'll deliver on</p>
                    <p className="font-medium">{startDate}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Pickup on</p>
                    <p className="font-medium">{endDate}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Deliver to</p>
                    <p className="font-medium">{deliveryLocation}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Delivery time</p>
                    <p className="font-medium">{deliveryTime}</p>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                  <p className="text-sm text-gray-700 mb-3">Please ensure that you consider the following:</p>
                  <ul className="text-sm text-gray-700 space-y-2">
                    <li className="flex items-start">
                      <span className="mr-2">•</span>
                      <span>
                        All items are carefully inspected before and after rentals. Any damage upon return is subject to 
                        additional fees. We highly recommend that you purchase the Damage Waiver to protect you from any 
                        accidental damages to the equipment.
                      </span>
                    </li>
                    <li className="flex items-start">
                      <span className="mr-2">•</span>
                      <span>
                        Please make sure to add the correct height and the weight of the person who'd be using the equipment. 
                        This is to ensure the equipment you order is right for the person who'd be using it.
                      </span>
                    </li>
                    <li className="flex items-start">
                      <span className="mr-2">•</span>
                      <span>
                        A tracking device may be installed on the equipment you rent. This is to ensure the equipment does 
                        not get stolen or misplaced while you are using it. We do not store this tracking information anywhere 
                        and only access the tracking in the event the equipment goes missing.
                      </span>
                    </li>
                  </ul>
                </div>

                <p className="text-sm text-gray-600 mb-4">
                  Something doesn't look right? Send us an <a href="#" className="text-primary hover:underline">order modification request</a>.
                </p>

                <button
                  onClick={handleFinalSubmit}
                  disabled={submitting}
                  className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-3 px-6 rounded-lg transition disabled:opacity-50"
                >
                  {submitting ? 'Confirming Order...' : 'Confirm Order'}
                </button>
              </div>
            )}
          </div>

          {/* Step 4: Continue on our app */}
          <div className="border rounded-lg">
            <button
              onClick={() => setStep(step === 4 ? 0 : 4)}
              className="w-full flex items-center justify-between p-4 text-left"
            >
              <span className="font-semibold text-gray-800">4. Continue on our app</span>
              <span className="text-gray-500">{step === 4 ? '−' : '+'}</span>
            </button>
            
            {step === 4 && (
              <div className="p-6 border-t">
                <p className="text-sm text-gray-700 mb-4">
                  Cloud of Goods mobile app is the best way to manage your order from this point onwards. 
                  Simply download the app, copy and paste the login code below to continue your journey.
                </p>

                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                      <p className="text-3xl font-bold text-primary mb-2">609048</p>
                      <button className="text-sm text-primary hover:underline">📋 Copy code</button>
                    </div>
                  </div>
                  <div className="ml-8">
                    <div className="w-32 h-32 bg-white border-2 border-gray-300 rounded-lg p-2">
                      <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                        <span className="text-xs text-gray-500">QR Code</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 text-center mt-2">Scan to download</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
