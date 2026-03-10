'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface DashboardHeaderProps {
  currentDashboard: 'customer' | 'partner' | 'admin';
}

export default function DashboardHeader({ currentDashboard }: DashboardHeaderProps) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };3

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
      path: '/agent',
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

  // Filter options based on user role and current dashboard
  const availableOptions = dashboardOptions.filter(option => {
    // If user is admin on admin dashboard, only show admin dashboard
    if (user?.role === 'admin' && currentDashboard === 'admin') {
      return option.id === 'admin';
    }
    // For other cases, show options matching user's role
    return !option.requiredRole || user?.role === option.requiredRole;
  });

  const currentOption = dashboardOptions.find(opt => opt.id === currentDashboard);

  return (
    <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white">
      <div className="w-full px-6 py-6">
        <div className="flex items-center justify-between">
          <Link href="/home" className="cursor-pointer hover:opacity-80 transition">
            <h1 className="text-3xl font-bold">Cloud of Goods</h1>
            <p className="text-blue-100 mt-1">{currentOption?.label || 'Dashboard'}</p>
          </Link>
          
          <div className="flex items-center gap-4">
            {/* Dashboard Switcher Dropdown */}
            {availableOptions.length > 1 && (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-600 rounded-lg transition"
                >
                  <span>{currentOption?.icon}</span>
                  <span className="font-medium">{currentOption?.label}</span>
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
                    {availableOptions.map((option) => (
                      <Link
                        key={option.id}
                        href={option.path}
                        onClick={() => setIsDropdownOpen(false)}
                      >
                        <div 
                          className={`px-4 py-3 hover:bg-gray-50 cursor-pointer flex items-center gap-3 ${
                            currentDashboard === option.id ? 'bg-blue-50' : ''
                          }`}
                        >
                          <span className="text-xl">{option.icon}</span>
                          <span className={`text-sm ${
                            currentDashboard === option.id ? 'text-blue-600 font-semibold' : 'text-gray-700'
                          }`}>
                            {option.label}
                          </span>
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
            )}

            {/* User Info */}
            <div className="flex items-center gap-2">
              <div className="bg-blue-500 rounded-full w-10 h-10 flex items-center justify-center">
                <span className="text-lg font-semibold">{user?.name.charAt(0)}</span>
              </div>
              <div>
                <p className="font-medium text-sm">Hi, {user?.name.split(' ')[0]}</p>
                <p className="text-xs text-blue-200 capitalize">{user?.role}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
