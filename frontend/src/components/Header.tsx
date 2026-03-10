'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface HeaderProps {
  onSearch: (query: string) => void;
}

export default function Header({ onSearch }: HeaderProps) {
  const { user, logout } = useAuth();
  const { getCartItemCount, cart } = useCart();
  const router = useRouter();
  const [searchInput, setSearchInput] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  // Recalculate cart count whenever cart changes
  const cartItemCount = getCartItemCount();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchInput);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const dashboardOptions = [
    { 
      id: 'customer', 
      label: 'Dashboard', 
      path: '/home',
      icon: '🏠'
    },
    { 
      id: 'partner', 
      label: 'Partner Dashboard', 
      path: '/partner',
      icon: '🤝',
      requiredRole: 'partner'
    },
    { 
      id: 'admin', 
      label: 'Admin Dashboard', 
      path: '/admin',
      icon: '👨‍💼',
      requiredRole: 'admin'
    }
  ];

  const availableOptions = dashboardOptions.filter(option => {
    // If no role required, show to everyone
    if (!option.requiredRole) return true;
    
    // Only show options that match the user's exact role
    return user?.role === option.requiredRole;
  });

  return (
    <header className="bg-primary text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/home" className="flex items-center">
            <h1 className="text-2xl font-bold cursor-pointer hover:opacity-90 transition">
              Cloud of Goods
            </h1>
          </Link>

          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="flex-1 max-w-xl mx-8">
            <div className="relative">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search for items..."
                className="w-full px-4 py-2 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-secondary"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-600 hover:text-primary"
              >
                🔍
              </button>
            </div>
          </form>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            {/* Orders Link */}
            <Link href="/orders">
              <button className="p-2 hover:bg-blue-700 rounded-lg transition">
                <span className="text-2xl">📋</span>
              </button>
            </Link>

            {/* Cart Icon */}
            <Link href="/cart" className="relative">
              <button className="p-2 hover:bg-blue-700 rounded-lg transition">
                <span className="text-2xl">🛒</span>
                {cartItemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-secondary text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                    {cartItemCount}
                  </span>
                )}
              </button>
            </Link>
            
            {/* User Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 p-2 hover:bg-blue-700 rounded-lg transition"
              >
                <div className="bg-blue-500 rounded-full w-8 h-8 flex items-center justify-center">
                  <span className="text-sm font-semibold">{user?.name.charAt(0)}</span>
                </div>
                <span className="text-sm font-medium">Hi, {user?.name.split(' ')[0]}</span>
                <svg 
                  className={`w-4 h-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="text-xs text-gray-500 font-medium">ACCOUNT & ORDERS</p>
                  </div>
                  
                  {/* Active Orders and Order History */}
                  <Link href="/active-orders" onClick={() => setIsDropdownOpen(false)}>
                    <div className="px-4 py-3 hover:bg-gray-50 cursor-pointer flex items-center gap-3">
                      <span className="text-xl">📦</span>
                      <span className="text-sm text-gray-700">Active orders</span>
                    </div>
                  </Link>
                  <Link href="/orders" onClick={() => setIsDropdownOpen(false)}>
                    <div className="px-4 py-3 hover:bg-gray-50 cursor-pointer flex items-center gap-3">
                      <span className="text-xl">📋</span>
                      <span className="text-sm text-gray-700">Order history</span>
                    </div>
                  </Link>
                  
                  <div className="border-t border-gray-100 my-2"></div>
                  
                  {availableOptions.map((option) => (
                    <Link
                      key={option.id}
                      href={option.path}
                      onClick={() => setIsDropdownOpen(false)}
                    >
                      <div className="px-4 py-3 hover:bg-gray-50 cursor-pointer flex items-center gap-3">
                        <span className="text-xl">{option.icon}</span>
                        <span className="text-sm text-gray-700">{option.label}</span>
                      </div>
                    </Link>
                  ))}
                  <div className="border-t border-gray-100 mt-2 pt-2">
                    <Link href="/account-settings" onClick={() => setIsDropdownOpen(false)}>
                      <div className="px-4 py-3 hover:bg-gray-50 cursor-pointer flex items-center gap-3">
                        <span className="text-xl">⚙️</span>
                        <span className="text-sm text-gray-700">Account settings</span>
                      </div>
                    </Link>
                    <Link href="/privacy-policy" onClick={() => setIsDropdownOpen(false)}>
                      <div className="px-4 py-3 hover:bg-gray-50 cursor-pointer flex items-center gap-3">
                        <span className="text-xl">🔒</span>
                        <span className="text-sm text-gray-700">Privacy policy</span>
                      </div>
                    </Link>
                    <Link href="/terms" onClick={() => setIsDropdownOpen(false)}>
                      <div className="px-4 py-3 hover:bg-gray-50 cursor-pointer flex items-center gap-3">
                        <span className="text-xl">📄</span>
                        <span className="text-sm text-gray-700">Terms of use</span>
                      </div>
                    </Link>
                    <button 
                      onClick={() => {
                        setIsDropdownOpen(false);
                        handleLogout();
                      }}
                      className="w-full px-4 py-3 hover:bg-gray-50 cursor-pointer flex items-center gap-3 text-left"
                    >
                      <span className="text-xl">🚪</span>
                      <span className="text-sm text-gray-700">Log out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-t border-blue-800">
          <nav className="flex space-x-8 py-3">
            <button className="text-white font-medium border-b-2 border-white pb-1">
              Rentals
            </button>
            <button className="text-blue-200 hover:text-white font-medium">
              Locations
            </button>
            <button className="text-blue-200 hover:text-white font-medium">
              Make Money
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}
