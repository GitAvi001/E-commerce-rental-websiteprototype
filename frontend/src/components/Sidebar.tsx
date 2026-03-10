'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

const Sidebar = () => {
  const { user } = useAuth();
  const [expandedSections, setExpandedSections] = useState<{
    [key: string]: boolean;
  }>({
    popularRentals: true,
    categories: true,
    locations: false,
    account: false,
  });

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const popularRentals = [
    { name: 'All rentals', href: '/home' },
    { name: 'Scooters', href: '/home?category=scooters' },
    { name: 'Wheelchairs', href: '/home?category=wheelchairs' },
    { name: 'Baby & Kids', href: '/home?category=baby-kids' },
    { name: 'Medical', href: '/home?category=medical' },
    { name: 'Bikes', href: '/home?category=bikes' },
    { name: 'Party', href: '/home?category=party' },
    { name: 'Camping', href: '/home?category=camping' },
    { name: 'Golf Carts', href: '/home?category=golf-carts' },
    { name: 'ATVs', href: '/home?category=atvs' },
  ];

  const categories = [
    { name: 'Baby & kids', href: '/home?category=baby-kids' },
    { name: 'Wheelchairs', href: '/home?category=wheelchairs' },
    { name: 'Scooters', href: '/home?category=scooters' },
    { name: 'Bikes', href: '/home?category=bikes' },
    { name: 'Camping', href: '/home?category=camping' },
    { name: 'Medical', href: '/home?category=medical' },
    { name: 'Party', href: '/home?category=party' },
    { name: 'Golf Carts', href: '/home?category=golf-carts' },
    { name: 'ATVs', href: '/home?category=atvs' },
  ];

  const locations = [
    { name: 'Cities', href: '/locations/cities' },
    { name: 'Attractions', href: '/locations/attractions' },
    { name: 'Hotels', href: '/locations/hotels' },
    { name: 'Experiences', href: '/locations/experiences' },
    { name: 'Events', href: '/locations/events' },
    { name: 'Cruises', href: '/locations/cruises' },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex-shrink-0 overflow-y-auto h-[calc(100vh-64px)] sticky top-16">
      <div className="p-4">
        {/* User Info Section */}
        {user && (
          <div className="mb-6 p-3 bg-blue-50 rounded-lg">
            <h3 className="text-sm font-semibold text-gray-900 mb-1">Welcome!</h3>
            <p className="text-sm text-gray-700">{user.name}</p>
            <p className="text-xs text-gray-500 capitalize mt-1">
              {user.role === 'customer' ? '👤 Customer' : 
               user.role === 'partner' ? '🤝 Partner' : 
               user.role === 'admin' ? '⚡ Admin' : user.role}
            </p>
          </div>
        )}

        {/* Popular Rentals Section */}
        <div className="mb-6">
          <button
            onClick={() => toggleSection('popularRentals')}
            className="flex items-center justify-between w-full text-sm font-semibold text-gray-900 mb-3 hover:text-blue-600"
          >
            <span>Popular rentals</span>
            {expandedSections.popularRentals ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            )}
          </button>
          {expandedSections.popularRentals && (
            <ul className="space-y-1">
              {popularRentals.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="flex items-center justify-between py-2 px-3 text-sm text-gray-700 hover:bg-gray-100 rounded-md group"
                  >
                    <span>{item.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Categories Section */}
        <div className="mb-6">
          <button
            onClick={() => toggleSection('categories')}
            className="flex items-center justify-between w-full text-sm font-semibold text-gray-900 mb-3 hover:text-blue-600"
          >
            <span>Categories</span>
            {expandedSections.categories ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            )}
          </button>
          {expandedSections.categories && (
            <ul className="space-y-1">
              {categories.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="flex items-center justify-between py-2 px-3 text-sm text-gray-700 hover:bg-gray-100 rounded-md group"
                  >
                    <span>{item.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Locations Section */}
        <div className="mb-6">
          <button
            onClick={() => toggleSection('locations')}
            className="flex items-center justify-between w-full text-sm font-semibold text-gray-900 mb-3 hover:text-blue-600"
          >
            <span>Locations</span>
            {expandedSections.locations ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            )}
          </button>
          {expandedSections.locations && (
            <ul className="space-y-1">
              {locations.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="flex items-center justify-between py-2 px-3 text-sm text-gray-700 hover:bg-gray-100 rounded-md"
                  >
                    <span>{item.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Account Section */}
        <div className="mb-6">
          <button
            onClick={() => toggleSection('account')}
            className="flex items-center justify-between w-full text-sm font-semibold text-gray-900 mb-3 hover:text-blue-600"
          >
            <span>Account</span>
            {expandedSections.account ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            )}
          </button>
        </div>

        {/* FAQs */}
        <div className="mb-4">
          <Link
            href="/faqs"
            className="block py-2 px-3 text-sm text-gray-700 hover:bg-gray-100 rounded-md"
          >
            FAQs
          </Link>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
