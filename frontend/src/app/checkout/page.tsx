'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { orderService, productService } from '@/services/api';
import { format } from 'date-fns';
import DateRangePicker from '@/components/DateRangePicker';
import { Item } from '@/types';

// Tiered pricing structure based on rental duration (matches backend)
const rentalPricingTiers: Record<number, number> = {
  1: 85.0,
  2: 110.0,
  3: 155.0,
  4: 170.0,
  5: 205.0,
  6: 220.0,
  7: 230.0,
  8: 230.0,
  9: 235.0,
  10: 245.0,
};

// City-based delivery fees (matches backend)
const cityDeliveryFees: Record<string, number> = {
  // Florida
  'Orlando': 25.0,
  'Tampa': 30.0,
  'Miami': 35.0,
  'Jacksonville': 40.0,
  'Fort': 30.0, // Fort Lauderdale, Fort Myers
  'Tallahassee': 45.0,
  
  // New York / New Jersey
  'New York': 30.0,
  'Newark': 35.0,
  'Manhattan': 40.0,
  'Brooklyn': 35.0,
  'Queens': 35.0,
  'Bronx': 35.0,
  'Buffalo': 40.0,
  
  // California
  'Los Angeles': 35.0,
  'San Francisco': 40.0,
  'San Diego': 35.0,
  'San Jose': 40.0,
  'Sacramento': 35.0,
  'Fresno': 30.0,
  
  // Texas
  'Houston': 30.0,
  'Dallas': 30.0,
  'Austin': 35.0,
  'San Antonio': 30.0,
  'Fort Worth': 30.0,
  
  // Illinois
  'Chicago': 35.0,
  'Springfield': 30.0,
  
  // Pennsylvania
  'Philadelphia': 35.0,
  'Pittsburgh': 35.0,
  
  // Arizona
  'Phoenix': 30.0,
  'Tucson': 35.0,
  
  // Washington
  'Seattle': 40.0,
  'Spokane': 35.0,
  
  // Massachusetts
  'Boston': 40.0,
  
  // Georgia
  'Atlanta': 30.0,
  
  // Colorado
  'Denver': 35.0,
  
  // Nevada
  'Las Vegas': 35.0,
  
  // Oregon
  'Portland': 35.0,
};

// Platform fee percentage
const PLATFORM_FEE_PERCENTAGE = 0.03; // 3%

export default function CheckoutPage() {
  const { isAuthenticated, user, isLoading: authLoading } = useAuth();
  const { cart, clearCart, addToCart } = useCart();
  const router = useRouter();
  const searchParams = useSearchParams();
  const locationInputRef = useRef<HTMLDivElement>(null);
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [directItem, setDirectItem] = useState<Item | null>(null);
  const [directQuantity, setDirectQuantity] = useState(1);

  // Step 1: Rental Period & Location (all on same page)
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [locationValidated, setLocationValidated] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [rentalPeriod, setRentalPeriod] = useState({ startDate: '', endDate: '' });
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  
  // Location-to-Item availability mapping (hardcoded for demo)
  // Key: location string, Value: array of available item IDs
  const locationItemAvailability: Record<string, string[]> = {
    // Florida locations
    '123 Main St, Orlando, FL, USA': ['1001', '1002', '1003', '1010', '1011', '1012'],
    'Orlando International Airport (MCO), Orlando, FL, USA': ['1001', '1002', '1010', '1011'],
    'Walt Disney World Resort, Orlando, FL, USA': ['1003', '1010', '1012'],
    '456 Bay St, Tampa, FL, USA': ['1004', '1005', '1006'],
    'Tampa International Airport (TPA), Tampa, FL, USA': ['1001', '1006'],
    '789 Ocean Dr, Miami, FL, USA': ['1007', '1008', '1009'],
    'Miami International Airport (MIA), Miami, FL, USA': ['1001', '1009'],
    '321 River Rd, Jacksonville, FL, USA': [], // Out of capacity
    
    // New York / New Jersey locations
    '100 Broadway, New York, NY, USA': ['1001', '1002', '1010'],
    '500 5th Ave, Manhattan, NY, USA': ['1001', '1002', '1003'],
    '123 Brooklyn Bridge, Brooklyn, NY, USA': ['1004', '1005', '1006'],
    'Newark Liberty Airport (EWR), Newark, NJ, USA': ['1001', '1010'],
    'John F. Kennedy Airport (JFK), Queens, NY, USA': ['1001', '1002', '1010'],
    
    // California locations
    '1000 Hollywood Blvd, Los Angeles, CA, USA': ['1001', '1003', '1010', '1011'],
    'LAX International Airport, Los Angeles, CA, USA': ['1001', '1010'],
    '100 Market St, San Francisco, CA, USA': ['1002', '1003', '1004'],
    'SFO International Airport, San Francisco, CA, USA': ['1001', '1002'],
    '500 Broadway, San Diego, CA, USA': ['1005', '1006', '1007'],
    
    // Texas locations
    '1500 Main St, Houston, TX, USA': ['1001', '1004', '1010'],
    'George Bush Airport (IAH), Houston, TX, USA': ['1001', '1010'],
    '2000 Commerce St, Dallas, TX, USA': ['1002', '1005', '1011'],
    'Dallas/Fort Worth Airport (DFW), Dallas, TX, USA': ['1001', '1002'],
    '300 Congress Ave, Austin, TX, USA': ['1003', '1006', '1012'],
    
    // Illinois locations
    '100 N Michigan Ave, Chicago, IL, USA': ['1001', '1002', '1003', '1010'],
    'O\'Hare International Airport (ORD), Chicago, IL, USA': ['1001', '1010'],
    
    // Pennsylvania locations
    '1500 Market St, Philadelphia, PA, USA': ['1002', '1004', '1010'],
    '600 Grant St, Pittsburgh, PA, USA': ['1003', '1005', '1011'],
    
    // Arizona locations
    '100 N Central Ave, Phoenix, AZ, USA': ['1001', '1006', '1010'],
    'Phoenix Sky Harbor Airport (PHX), Phoenix, AZ, USA': ['1001', '1010'],
    
    // Washington locations
    '1000 4th Ave, Seattle, WA, USA': ['1002', '1003', '1010'],
    'Seattle-Tacoma Airport (SEA), Seattle, WA, USA': ['1001', '1002'],
    
    // Massachusetts locations
    '100 Cambridge St, Boston, MA, USA': ['1001', '1002', '1004', '1010'],
    'Logan International Airport (BOS), Boston, MA, USA': ['1001', '1010'],
    
    // Georgia locations
    '100 Peachtree St, Atlanta, GA, USA': ['1003', '1005', '1010'],
    'Hartsfield-Jackson Airport (ATL), Atlanta, GA, USA': ['1001', '1010'],
    
    // Colorado locations
    '1000 16th St, Denver, CO, USA': ['1002', '1004', '1010'],
    
    // Nevada locations
    '3400 Las Vegas Blvd, Las Vegas, NV, USA': ['1001', '1006', '1010', '1011'],
    
    // Oregon locations
    '1000 SW Broadway, Portland, OR, USA': ['1002', '1003', '1010'],
  };
  
  const [locationSuggestions] = useState([
    // Florida
    '123 Main St, Orlando, FL, USA',
    'Orlando International Airport (MCO), Orlando, FL, USA',
    'Walt Disney World Resort, Orlando, FL, USA',
    '456 Bay St, Tampa, FL, USA',
    'Tampa International Airport (TPA), Tampa, FL, USA',
    '789 Ocean Dr, Miami, FL, USA',
    'Miami International Airport (MIA), Miami, FL, USA',
    '321 River Rd, Jacksonville, FL, USA',
    
    // New York / New Jersey
    '100 Broadway, New York, NY, USA',
    '500 5th Ave, Manhattan, NY, USA',
    '123 Brooklyn Bridge, Brooklyn, NY, USA',
    'Newark Liberty Airport (EWR), Newark, NJ, USA',
    'John F. Kennedy Airport (JFK), Queens, NY, USA',
    
    // California
    '1000 Hollywood Blvd, Los Angeles, CA, USA',
    'LAX International Airport, Los Angeles, CA, USA',
    '100 Market St, San Francisco, CA, USA',
    'SFO International Airport, San Francisco, CA, USA',
    '500 Broadway, San Diego, CA, USA',
    
    // Texas
    '1500 Main St, Houston, TX, USA',
    'George Bush Airport (IAH), Houston, TX, USA',
    '2000 Commerce St, Dallas, TX, USA',
    'Dallas/Fort Worth Airport (DFW), Dallas, TX, USA',
    '300 Congress Ave, Austin, TX, USA',
    
    // Illinois
    '100 N Michigan Ave, Chicago, IL, USA',
    'O\'Hare International Airport (ORD), Chicago, IL, USA',
    
    // Pennsylvania
    '1500 Market St, Philadelphia, PA, USA',
    '600 Grant St, Pittsburgh, PA, USA',
    
    // Arizona
    '100 N Central Ave, Phoenix, AZ, USA',
    'Phoenix Sky Harbor Airport (PHX), Phoenix, AZ, USA',
    
    // Washington
    '1000 4th Ave, Seattle, WA, USA',
    'Seattle-Tacoma Airport (SEA), Seattle, WA, USA',
    
    // Massachusetts
    '100 Cambridge St, Boston, MA, USA',
    'Logan International Airport (BOS), Boston, MA, USA',
    
    // Georgia
    '100 Peachtree St, Atlanta, GA, USA',
    'Hartsfield-Jackson Airport (ATL), Atlanta, GA, USA',
    
    // Colorado
    '1000 16th St, Denver, CO, USA',
    
    // Nevada
    '3400 Las Vegas Blvd, Las Vegas, NV, USA',
    
    // Oregon
    '1000 SW Broadway, Portland, OR, USA',
  ]);
  const [filteredLocations, setFilteredLocations] = useState(locationSuggestions);

  // Step 2: Payment
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');

  // Delivery details (shown in step 1 after location validation)
  const [deliveryTime, setDeliveryTime] = useState('');
  const [pickupTime, setPickupTime] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [useSameAddress, setUseSameAddress] = useState(true);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (locationInputRef.current && !locationInputRef.current.contains(event.target as Node)) {
        setShowLocationDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (authLoading) return;
    
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    // Set default mobile number (hardcoded for demo)
    setMobileNumber('+94*******718');

    // Check if coming from product details page with direct item
    const itemId = searchParams.get('itemId');
    const quantity = searchParams.get('quantity');
    
    if (itemId && quantity) {
      // Load the item directly
      loadDirectItem(itemId, parseInt(quantity));
    } else if (cart.items.length === 0) {
      router.push('/home');
    } else {
      // Pre-fill dates from cart items
      if (cart.items[0].dateRange) {
        setRentalPeriod({
          startDate: cart.items[0].dateRange.startDate,
          endDate: cart.items[0].dateRange.endDate,
        });
      }
    }
  }, [isAuthenticated, authLoading, cart, router, searchParams, user]);

  const loadDirectItem = async (itemId: string, quantity: number) => {
    try {
      const item = await productService.getById(itemId);
      setDirectItem(item);
      setDirectQuantity(quantity);
    } catch (error) {
      console.error('Failed to load item:', error);
      router.push('/home');
    }
  };

  const calculateDays = () => {
    if (!rentalPeriod.startDate || !rentalPeriod.endDate) return 0;
    return Math.ceil(
      (new Date(rentalPeriod.endDate).getTime() - new Date(rentalPeriod.startDate).getTime()) /
        (1000 * 60 * 60 * 24)
    );
  };

  const handleLocationChange = (value: string) => {
    setDeliveryLocation(value);
    setShowLocationDropdown(true);
    setLocationValidated(false);
    setLocationError('');
    
    // Filter locations based on input
    if (value.trim() === '') {
      setFilteredLocations(locationSuggestions);
    } else {
      const filtered = locationSuggestions.filter(loc =>
        loc.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredLocations(filtered);
    }
  };

  const selectLocation = (location: string) => {
    setDeliveryLocation(location);
    setShowLocationDropdown(false);
    validateLocation(location);
  };

  const validateLocation = (location: string) => {
    // Get current item ID (either from direct item or first cart item)
    const currentItemId = directItem?.id || (cart.items.length > 0 ? cart.items[0].item.id : null);
    
    // Check if this location is in our mapping
    const availableItems = locationItemAvailability[location];
    
    if (!availableItems) {
      // Location not in our system or not recognized
      setLocationValidated(false);
      setLocationError('Sorry, we are out of delivery capacity for this location. Please select from the suggested locations.');
      return;
    }
    
    if (availableItems.length === 0) {
      // Location exists but no items available
      setLocationValidated(false);
      setLocationError('Sorry, we are out of delivery capacity for the selected dates. Please try another location or different dates.');
      return;
    }
    
    // Check if current item is available at this location
    if (currentItemId && !availableItems.includes(currentItemId)) {
      setLocationValidated(false);
      setLocationError('Sorry, this item is not available for delivery at the selected location. Please try another location.');
      return;
    }
    
    // Location is valid and item is available
    setLocationValidated(true);
    setLocationError('');
  };

  const handleLocationBlur = () => {
    // Validate on blur if user typed a custom location
    if (deliveryLocation && !locationValidated) {
      validateLocation(deliveryLocation);
    }
  };

  // Calculate daily rate using tiered pricing
  const calculateDailyRate = (days: number): number => {
    if (days <= 10) {
      return rentalPricingTiers[days] || 0;
    }
    // For days > 10, use day 10 rate + $10 per additional day
    const baseTenDayRate = rentalPricingTiers[10];
    const additionalDays = days - 10;
    return baseTenDayRate + (additionalDays * 10);
  };

  // Extract city from address string
  const extractCityFromAddress = (address: string): string => {
    const parts = address.split(',');
    if (parts.length >= 2) {
      const city = parts[1].trim();
      // Handle city names that might include state abbreviation
      const cityParts = city.split(' ');
      return cityParts[0];
    }
    return parts[0].trim();
  };

  // Get delivery fee for a city
  const getDeliveryFee = (city: string): number => {
    return cityDeliveryFees[city] || 30.0; // Default to $30 if city not found
  };

  // Calculate rental fee (base cost before fees)
  const calculateRentalFee = () => {
    if (!rentalPeriod.startDate || !rentalPeriod.endDate) return 0;
    
    const days = calculateDays();
    const dailyRate = calculateDailyRate(days);
    
    if (directItem) {
      return dailyRate * directQuantity;
    } else {
      // For cart items, multiply by total quantity
      const totalQuantity = cart.items.reduce((sum, item) => sum + item.quantity, 0);
      return dailyRate * totalQuantity;
    }
  };

  // Calculate delivery fees
  const calculateDeliveryFees = () => {
    if (!deliveryLocation || !locationValidated) return { pickup: 0, dropoff: 0 };
    
    const city = extractCityFromAddress(deliveryLocation);
    const fee = getDeliveryFee(city);
    
    return {
      pickup: fee,
      dropoff: fee,
    };
  };

  // Calculate platform fee
  const calculatePlatformFee = () => {
    const rentalFee = calculateRentalFee();
    return rentalFee * PLATFORM_FEE_PERCENTAGE;
  };

  // Calculate total with all fees
  const calculateTotal = () => {
    const rentalFee = calculateRentalFee();
    const deliveryFees = calculateDeliveryFees();
    const platformFee = calculatePlatformFee();
    
    return rentalFee + deliveryFees.pickup + deliveryFees.dropoff + platformFee;
  };

  const handleStep1Next = () => {
    // Validate delivery location
    if (!deliveryLocation) {
      alert('Please enter delivery location');
      return;
    }
    if (!locationValidated) {
      alert('Please select a valid delivery location from available cities');
      return;
    }
    
    // Validate rental period
    if (!rentalPeriod.startDate || !rentalPeriod.endDate) {
      alert('Please select rental dates');
      return;
    }
    
    // Validate mobile number
    if (!mobileNumber) {
      alert('Please enter mobile number');
      return;
    }
    
    setStep(2);
  };

  const handleStep2Next = () => {
    // This function is no longer used - keeping for compatibility
    setStep(2);
  };

  const handlePayment = async () => {
    if (!cardNumber || !expiryDate || !cvv) {
      alert('Please fill in all payment details');
      return;
    }

    setLoading(true);
    try {
      // Determine pickup and dropoff addresses
      const pickupAddress = deliveryLocation;
      const dropoffAddress = useSameAddress ? deliveryLocation : deliveryLocation; // TODO: Add separate dropoff field
      
      // Create orders - either for direct item or cart items
      if (directItem) {
        // Single item from product details page
        await orderService.create({
          itemId: directItem.id,
          quantity: directQuantity,
          dateRange: {
            startDate: rentalPeriod.startDate,
            endDate: rentalPeriod.endDate,
          },
          pickupAddress: pickupAddress,
          dropoffAddress: dropoffAddress,
        });
      } else {
        // Multiple items from cart
        for (const cartItem of cart.items) {
          await orderService.create({
            itemId: cartItem.item.id,
            quantity: cartItem.quantity,
            dateRange: {
              startDate: rentalPeriod.startDate,
              endDate: rentalPeriod.endDate,
            },
            pickupAddress: pickupAddress,
            dropoffAddress: dropoffAddress,
          });
        }
      }

      // Clear cart if items were from cart
      if (!directItem) {
        clearCart();
      }

      // Prepare order details for the summary page
      const orderId = Math.floor(Math.random() * 900000) + 100000;
      const days = calculateDays();
      const total = calculateTotal();
      
      // Get item details - either from direct item or first cart item
      const itemName = directItem ? directItem.title : cart.items[0].item.title;
      const quantity = directItem ? directQuantity : cart.items[0].quantity;
      
      // Build query parameters
      const params = new URLSearchParams({
        orderId: orderId.toString(),
        itemName: itemName,
        quantity: quantity.toString(),
        startDate: formatDate(rentalPeriod.startDate),
        endDate: formatDate(rentalPeriod.endDate),
        location: deliveryLocation,
        deliveryTime: deliveryTime,
        pickupTime: pickupTime,
        total: total.toFixed(2),
        days: days.toString(),
      });

      // Redirect to order summary page
      router.push(`/order-summary?${params.toString()}`);
    } catch (error) {
      console.error('Payment failed:', error);
      alert('Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-primary text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-2xl font-bold">Cloud⛅Goods</h1>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Checkout Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6">
              {/* Progress Indicator */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-sm font-medium ${step >= 1 ? 'text-primary' : 'text-gray-400'}`}>
                    Delivery Details
                  </span>
                  <span className={`text-sm font-medium ${step >= 2 ? 'text-primary' : 'text-gray-400'}`}>
                    Payment
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(step / 2) * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Step 1: Delivery Location, Rental Period & Details (all in one page) */}
              {step === 1 && (
                <div>
                  {/* 1. Delivery Location */}
                  <h2 className="text-xl font-bold text-gray-800 mb-4">Enter delivery location*</h2>
                  
                  <div className="mb-4 relative" ref={locationInputRef}>
                    <input
                      type="text"
                      value={deliveryLocation}
                      onChange={(e) => handleLocationChange(e.target.value)}
                      onBlur={handleLocationBlur}
                      onFocus={() => setShowLocationDropdown(true)}
                      placeholder="Oregon City, OR, USA"
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent ${
                        locationError ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    
                    {/* Dropdown with location suggestions */}
                    {showLocationDropdown && filteredLocations.length > 0 && (
                      <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                        {filteredLocations.map((loc, idx) => (
                          <div
                            key={idx}
                            onClick={() => selectLocation(loc)}
                            className="px-4 py-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                          >
                            <p className="text-sm text-gray-800">{loc}</p>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {/* Show message if no results */}
                    {showLocationDropdown && filteredLocations.length === 0 && deliveryLocation && (
                      <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg">
                        <div className="px-4 py-3 text-sm text-gray-500">
                          No locations found. Continue typing or enter a custom address.
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Location Error Message */}
                  {locationError && (
                    <div className="mb-4 p-3 bg-orange-50 border border-orange-300 rounded-lg flex items-start space-x-2">
                      <span className="text-orange-600 text-xl">⚠️</span>
                      <p className="text-sm text-orange-700">{locationError}</p>
                    </div>
                  )}

                  <div className="mb-4">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={useSameAddress}
                        onChange={(e) => setUseSameAddress(e.target.checked)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-gray-700">Use same address for both drop-off and pickup</span>
                    </label>
                  </div>

                  {/* 2. Rental Period (shows on same page after location) */}
                  {locationValidated && (
                    <>
                      <h2 className="text-xl font-bold text-gray-800 mb-4 mt-6">Enter rental period*</h2>
                      
                      <DateRangePicker
                        startDate={rentalPeriod.startDate}
                        endDate={rentalPeriod.endDate}
                        onStartDateChange={(date) => setRentalPeriod({ ...rentalPeriod, startDate: date })}
                        onEndDateChange={(date) => setRentalPeriod({ ...rentalPeriod, endDate: date })}
                        minDate={new Date()}
                      />

                      {rentalPeriod.startDate && rentalPeriod.endDate && (
                        <>
                          {/* Date Range Display */}
                          <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-start space-x-2">
                            <span className="text-green-600 text-xl">🔥</span>
                            <p className="text-sm text-green-700">This item is in high demand. Secure yours now.</p>
                          </div>

                          {/* 3. Delivery Time Options */}
                          <div className="grid grid-cols-2 gap-4 mt-6 mb-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Delivery time (optional)
                              </label>
                              <select
                                value={deliveryTime}
                                onChange={(e) => setDeliveryTime(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                              >
                                <option value="">Flexible</option>
                                <option>08:00 am - 09:00 am</option>
                                <option>09:00 am - 10:00 am</option>
                                <option>10:00 am - 11:00 am</option>
                                <option>11:00 am - 12:00 pm</option>
                                <option>12:00 pm - 01:00 pm</option>
                                <option>01:00 pm - 02:00 pm</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Pickup time (optional)
                              </label>
                              <select
                                value={pickupTime}
                                onChange={(e) => setPickupTime(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                              >
                                <option value="">Flexible</option>
                                <option>09:00 am - 10:00 am</option>
                                <option>10:00 am - 11:00 am</option>
                                <option>11:00 am - 12:00 pm</option>
                                <option>12:00 pm - 01:00 pm</option>
                                <option>01:00 pm - 02:00 pm</option>
                                <option>02:00 pm - 03:00 pm</option>
                              </select>
                            </div>
                          </div>

                          {/* 4. Mobile Number */}
                          <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Mobile number*
                            </label>
                            <input
                              type="tel"
                              value={mobileNumber}
                              readOnly
                              disabled
                              placeholder="+947*******818"
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
                            />
                          </div>

                          {/* 5. Notes (Optional) */}
                          <div className="mb-6">
                            <button
                              onClick={() => setNotes(notes && notes !== 'expanded' ? '' : 'expanded')}
                              className="text-primary hover:text-primary-dark font-medium text-sm"
                            >
                              + Notes/instructions (optional)
                            </button>
                            {notes && notes !== '' && (
                              <textarea
                                value={notes === 'expanded' ? '' : notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Anything else we should know? (Ex: hotel room #, cruise ship, airline info, special delivery instructions, etc.)"
                                rows={3}
                                className="w-full mt-2 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                              />
                            )}
                          </div>
                        </>
                      )}
                    </>
                  )}

                  <button
                    onClick={handleStep1Next}
                    disabled={!locationValidated || !rentalPeriod.startDate || !rentalPeriod.endDate || !mobileNumber}
                    className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-3 px-6 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              )}

              {/* Step 2: Payment */}
              {step === 2 && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-800">Payment</h2>
                    <img src="https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg" alt="Stripe" className="h-6" />
                  </div>

                  <div className="mb-6">
                    <div className="flex space-x-4 mb-4">
                      <button
                        onClick={() => setPaymentMethod('card')}
                        className={`flex-1 py-2 px-4 rounded-lg font-medium ${
                          paymentMethod === 'card'
                            ? 'bg-primary text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        💳 Card
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Card number
                        </label>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="1234 5678 9012 3456"
                          maxLength={19}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Expiration (MM/YY)
                          </label>
                          <input
                            type="text"
                            value={expiryDate}
                            onChange={(e) => setExpiryDate(e.target.value)}
                            placeholder="11 / 30"
                            maxLength={7}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Security code
                          </label>
                          <input
                            type="text"
                            value={cvv}
                            onChange={(e) => setCvv(e.target.value)}
                            placeholder="789"
                            maxLength={4}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex space-x-4">
                    <button
                      onClick={() => setStep(2)}
                      className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-lg transition"
                    >
                      Back
                    </button>
                    <button
                      onClick={handlePayment}
                      disabled={loading}
                      className="flex-1 bg-secondary hover:bg-secondary-dark text-white font-semibold py-3 px-6 rounded-lg transition disabled:opacity-50"
                    >
                      {loading ? 'Processing...' : 'Submit'}
                    </button>
                  </div>

                  <p className="text-xs text-gray-500 text-center mt-4">
                    By clicking "Submit", you agree to Rental Commerce Inc. Terms of use and Rental agreement.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
              <h3 className="font-semibold text-lg text-gray-800 mb-4">Order Summary</h3>

              {/* Show direct item if coming from product details */}
              {directItem ? (
                <div className="flex items-center space-x-3 mb-4 pb-4 border-b">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center text-2xl">
                    {directItem.imageUrl ? (
                      <img src={directItem.imageUrl} alt={directItem.title} className="w-full h-full object-cover rounded-lg" />
                    ) : (
                      <span>📦</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-sm text-gray-800">{directItem.title}</h4>
                    <p className="text-xs text-gray-600">Qty: {directQuantity}</p>
                  </div>
                </div>
              ) : (
                /* Show cart items if not coming from product details */
                cart.items.map((cartItem) => (
                  <div key={cartItem.id} className="flex items-center space-x-3 mb-4 pb-4 border-b">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center text-2xl">
                      📦
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-sm text-gray-800">{cartItem.item.title}</h4>
                      <p className="text-xs text-gray-600">Qty: {cartItem.quantity}</p>
                    </div>
                  </div>
                ))
              )}

              {rentalPeriod.startDate && rentalPeriod.endDate && (
                <>
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">{calculateDays()} day rental</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Delivery</span>
                      <span className="font-medium">{deliveryLocation || 'Not set'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Drop-off</span>
                      <span className="font-medium">{formatDate(rentalPeriod.startDate)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Drop-off Time</span>
                      <span className="font-medium">{deliveryTime}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Pickup</span>
                      <span className="font-medium">{formatDate(rentalPeriod.endDate)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Pickup Time</span>
                      <span className="font-medium">{pickupTime}</span>
                    </div>
                  </div>

                  <div className="border-t pt-4 space-y-2">
                    {/* Rental Fee Breakdown */}
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">
                        Rental for {calculateDays()} days
                      </span>
                      <span className="font-medium text-gray-800">${calculateRentalFee().toFixed(2)}</span>
                    </div>

                    {/* Delivery Fees - Only show when location is validated */}
                    {locationValidated && (
                      <>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Delivery - drop-off</span>
                          <span className="font-medium text-gray-800">${calculateDeliveryFees().dropoff.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Delivery - pickup</span>
                          <span className="font-medium text-gray-800">${calculateDeliveryFees().pickup.toFixed(2)}</span>
                        </div>
                      </>
                    )}

                    {/* Platform Fee */}
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Platform fee</span>
                      <span className="font-medium text-gray-800">${calculatePlatformFee().toFixed(2)}</span>
                    </div>

                    {/* Total */}
                    <div className="flex justify-between items-center pt-3 border-t mt-3">
                      <span className="font-bold text-gray-800">Total</span>
                      <span className="text-2xl font-bold text-primary">${calculateTotal().toFixed(2)}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Note: All prices shown in US Dollars</p>
                  </div>

                  <div className="mt-4 p-3 bg-green-50 rounded-lg flex items-center space-x-2">
                    <span className="text-green-600">✓</span>
                    <p className="text-sm text-green-800">Free cancellation before rental start date</p>
                  </div>
                </>
              )}

              {step === 3 && user && (
                <div className="mt-6 pt-6 border-t">
                  <h4 className="font-semibold text-sm text-gray-800 mb-2">Your Details</h4>
                  <p className="text-sm text-gray-600">{user.name}</p>
                  <p className="text-sm text-gray-600">{user.email}</p>
                  <p className="text-sm text-gray-600">{mobileNumber}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
