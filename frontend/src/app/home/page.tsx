'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { productService } from '@/services/api';
import { Item } from '@/types';
import Header from '@/components/Header';
import CategoryCard from '@/components/CategoryCard';
import ProductCard from '@/components/ProductCard';
import Footer from '@/components/Footer';
import Sidebar from '@/components/Sidebar';

const categories = [
  { id: 'scooters', name: 'Scooters', icon: '🛴' },
  { id: 'wheelchairs', name: 'Wheelchairs', icon: '♿' },
  { id: 'baby-kids', name: 'Baby & Kids', icon: '👶' },
  { id: 'medical', name: 'Medical', icon: '🏥' },
  { id: 'party', name: 'Party', icon: '🎉' },
  { id: 'bikes', name: 'Bikes', icon: '🚴' },
  { id: 'golf-carts', name: 'Golf Carts', icon: '⛳' },
  { id: 'atvs', name: 'ATVs', icon: '🏍️' },
  { id: 'camping', name: 'Camping', icon: '⛺' },
];

export default function HomePage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [items, setItems] = useState<Item[]>([]);
  const [filteredItems, setFilteredItems] = useState<Item[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Wait for auth to load before checking authentication
    if (authLoading) return;
    
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    loadItems();
  }, [isAuthenticated, authLoading, router]);

  // Handle category from URL query parameter
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam && items.length > 0) {
      setSelectedCategory(categoryParam);
      const filtered = items.filter(item => 
        item.category.toLowerCase() === categoryParam.toLowerCase()
      );
      setFilteredItems(filtered);
    } else if (!categoryParam && items.length > 0) {
      setSelectedCategory(null);
      setFilteredItems(items);
    }
  }, [searchParams, items]);

  const loadItems = async () => {
    try {
      const data = await productService.getAll();
      setItems(data);
      
      // Check if there's a category in the URL
      const categoryParam = searchParams.get('category');
      if (categoryParam) {
        setSelectedCategory(categoryParam);
        const filtered = data.filter(item => 
          item.category.toLowerCase() === categoryParam.toLowerCase()
        );
        setFilteredItems(filtered);
      } else {
        setFilteredItems(data);
      }
    } catch (error) {
      console.error('Failed to load items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = (categoryId: string) => {
    setSelectedCategory(categoryId);
    const filtered = items.filter(item => 
      item.category.toLowerCase() === categoryId.toLowerCase()
    );
    setFilteredItems(filtered);
    // Update URL with category parameter
    router.push(`/home?category=${categoryId}`);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (!query) {
      setFilteredItems(items);
      setSelectedCategory(null);
      return;
    }
    
    const filtered = items.filter(item =>
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.description.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredItems(filtered);
  };

  const clearFilters = () => {
    setSelectedCategory(null);
    setSearchQuery('');
    setFilteredItems(items);
    // Remove category from URL
    router.push('/home');
  };

  // Show loading while auth is initializing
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
      <Header onSearch={handleSearch} />

      <div className="flex">
        {/* Sidebar */}
        <Sidebar />

        {/* Main Content */}
        <main className="flex-1 p-6">
          {/* Categories Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              Browse by Category
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {/* Browse All Category */}
              <div
                onClick={clearFilters}
                className={`bg-white rounded-lg p-4 text-center cursor-pointer transition-all hover:shadow-lg border-2 ${
                  !selectedCategory ? 'border-blue-600 bg-blue-50' : 'border-transparent hover:border-gray-300'
                }`}
              >
                <div className="text-4xl mb-2">📦</div>
                <h3 className="font-semibold text-gray-800">Browse All</h3>
              </div>
              
              {categories.map((category) => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  isSelected={selectedCategory === category.id}
                  onClick={() => handleCategoryClick(category.id)}
                />
              ))}
            </div>
            {selectedCategory && (
              <button
                onClick={clearFilters}
                className="mt-4 text-primary hover:text-primary-dark font-medium"
              >
                ← Back to all categories
              </button>
            )}
          </section>

          {/* Product Listings */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                {selectedCategory
                  ? `${categories.find(c => c.id === selectedCategory)?.name} Rentals`
                  : searchQuery
                  ? `Search Results for "${searchQuery}"`
                  : 'Hot Rentals'}
              </h2>
              <span className="text-gray-600">{filteredItems.length} items</span>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                <p className="mt-4 text-gray-600">Loading products...</p>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg">
                <p className="text-gray-600 text-lg">No items found</p>
                <button
                  onClick={clearFilters}
                  className="mt-4 text-primary hover:text-primary-dark font-medium"
                >
                  View all products
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredItems.map((item) => (
                  <ProductCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
      
      {/* Footer */}
      <Footer />
    </div>
  );
}
