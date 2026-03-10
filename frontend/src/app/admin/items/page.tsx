'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import DashboardHeader from '../../../components/DashboardHeader';

interface Item {
  id: string;
  title: string;
  category: string;
  description: string;
  sku: string;
  damageWaiverApplied: boolean;
  damageWaiverFees: number;
  purchasePrice: number;
  availableQuantity: number;
  pricePerDay: number;
  pricePerHour: number;
  image: string;
  location: string;
  ordersCount: number;
  itemAvailability?: string;
  availableLocations?: string[];
  unavailableLocations?: string[];
}

interface NewItemForm {
  lenderName: string;
  title: string;
  description: string;
  category: string;
  itemType: 'rental';
  availableToSell: boolean;
  itemSummary: string[];
  deliveryType: string;
  itemAvailability: string;
  availableLocations: string[];
  unavailableLocations: string[];
  enableDamageWaiver: boolean;
  damageWaiverFee: string;
  maxDamageWaiverFee: string;
  limitDamageWaiver: boolean;
  quantity: string;
  dailyRate: string;
  hourlyRate: string;
}

export default function AdminItems() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'add'>('all');
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    title: '',
    category: '',
    description: '',
    quantity: '',
    dailyRate: '',
    hourlyRate: ''
  });
  
  // Mock data for categories and cities
  const categories = ['Scooters', 'Wheelchairs', 'Medical Equipment', 'Baby Gear', 'Portable Equipment', 'Other'];
  const cities = ['Orlando, FL', 'Miami, FL', 'Tampa, FL', 'Jacksonville, FL', 'New York, NY', 'Los Angeles, CA', 'Chicago, IL', 'Houston, TX'];
  
  const [newItemForm, setNewItemForm] = useState<NewItemForm>({
    lenderName: '',
    title: '',
    description: '',
    category: '',
    itemType: 'rental',
    availableToSell: false,
    itemSummary: ['Certified clean', 'Inspected between rentals', 'We deliver to you wherever you are', '2 Hour rush delivery available', 'We match anyone\'s price'],
    deliveryType: 'All',
    itemAvailability: 'Globally available',
    availableLocations: [],
    unavailableLocations: [],
    enableDamageWaiver: false,
    damageWaiverFee: '',
    maxDamageWaiverFee: '',
    limitDamageWaiver: false,
    quantity: '',
    dailyRate: '',
    hourlyRate: ''
  });

  const handleNumberInput = (value: string, field: 'quantity' | 'dailyRate' | 'hourlyRate' | 'damageWaiverFee') => {
    // Prevent negative values
    const numValue = parseFloat(value);
    if (value === '' || numValue >= 0) {
      setNewItemForm({...newItemForm, [field]: value});
    }
  };

  const getAvailableLocationsDisplay = (item: Item) => {
    if (!item.itemAvailability) {
      return item.location; // Fallback to old location field
    }
    
    switch (item.itemAvailability) {
      case 'Globally available':
        return 'Globally available';
      case 'Globally unavailable':
        return 'Globally unavailable';
      case 'Only available in...':
        return item.availableLocations && item.availableLocations.length > 0
          ? item.availableLocations.join(', ')
          : 'No locations specified';
      case 'Globally available except for...':
        if (item.unavailableLocations && item.unavailableLocations.length > 0) {
          const allCities = cities;
          const availableCities = allCities.filter(city => !item.unavailableLocations?.includes(city));
          return availableCities.join(', ');
        }
        return 'Globally available';
      default:
        return item.location;
    }
  };

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchItems();
    }
  }, [user]);

  const fetchItems = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8080/api/v1/admin/items', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setItems(data);
      }
    } catch (error) {
      console.error('Error fetching items:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate location selection for "Only available in..."
    if (newItemForm.itemAvailability === 'Only available in...' && newItemForm.availableLocations.length === 0) {
      alert('Please select at least one city for availability');
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8080/api/v1/admin/items', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: newItemForm.title,
          description: newItemForm.description,
          category: newItemForm.category,
          pricePerDay: parseFloat(newItemForm.dailyRate),
          pricePerHour: parseFloat(newItemForm.hourlyRate),
          availableQuantity: parseInt(newItemForm.quantity),
          damageWaiverApplied: newItemForm.enableDamageWaiver,
          damageWaiverFees: newItemForm.enableDamageWaiver ? parseFloat(newItemForm.damageWaiverFee) : 0,
          location: newItemForm.itemAvailability === 'Globally available' ? 'Globally available' : 
                   newItemForm.itemAvailability === 'Only available in...' ? newItemForm.availableLocations.join(', ') :
                   newItemForm.itemAvailability === 'Globally unavailable' ? 'Globally unavailable' :
                   'Available except in ' + newItemForm.unavailableLocations.join(', '),
          image: '/placeholder-item.jpg'
        }),
      });

      if (response.ok) {
        alert('Item added successfully!');
        setNewItemForm({
          lenderName: '',
          title: '',
          description: '',
          category: '',
          itemType: 'rental',
          availableToSell: false,
          itemSummary: ['Certified clean', 'Inspected between rentals', 'We deliver to you wherever you are', '2 Hour rush delivery available', 'We match anyone\'s price'],
          deliveryType: 'All',
          itemAvailability: 'Globally available',
          availableLocations: [],
          unavailableLocations: [],
          enableDamageWaiver: false,
          damageWaiverFee: '',
          maxDamageWaiverFee: '',
          limitDamageWaiver: false,
          quantity: '',
          dailyRate: '',
          hourlyRate: ''
        });
        setActiveTab('all');
        fetchItems();
      } else {
        alert('Failed to add item');
      }
    } catch (error) {
      console.error('Error adding item:', error);
      alert('Error adding item');
    }
  };

  const handleEditClick = (item: Item) => {
    setEditingItemId(item.id);
    setEditForm({
      title: item.title,
      category: item.category,
      description: item.description,
      quantity: item.availableQuantity.toString(),
      dailyRate: item.pricePerDay?.toString() || '',
      hourlyRate: item.pricePerHour?.toString() || ''
    });
  };

  const handleUpdateItem = async (itemId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8080/api/v1/admin/items/${itemId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: editForm.title,
          category: editForm.category,
          description: editForm.description,
          availableQuantity: parseInt(editForm.quantity),
          pricePerDay: parseFloat(editForm.dailyRate),
          pricePerHour: parseFloat(editForm.hourlyRate)
        }),
      });

      if (response.ok) {
        alert('Item updated successfully!');
        setEditingItemId(null);
        fetchItems();
      } else {
        alert('Failed to update item');
      }
    } catch (error) {
      console.error('Error updating item:', error);
      alert('Error updating item');
    }
  };

  const handleCancelEdit = () => {
    setEditingItemId(null);
    setEditForm({
      title: '',
      category: '',
      description: '',
      quantity: '',
      dailyRate: '',
      hourlyRate: ''
    });
  };

  const handleDeleteItem = async (itemId: string, itemTitle: string) => {
    if (!confirm(`Are you sure you want to remove "${itemTitle}" from the inventory? This action cannot be undone.`)) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8080/api/v1/admin/items/${itemId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        alert('Item removed successfully!');
        fetchItems();
      } else {
        alert('Failed to remove item');
      }
    } catch (error) {
      console.error('Error deleting item:', error);
      alert('Error removing item');
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <DashboardHeader currentDashboard="admin" />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading items...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader currentDashboard="admin" />
      
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="w-64 bg-white shadow-md flex-shrink-0">
          <nav className="p-4">
            <ul className="space-y-2">
              <li>
                <a
                  href="/admin"
                  className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-blue-50 rounded-lg"
                >
                  <span className="text-xl">📊</span>
                  <span>Dashboard</span>
                </a>
              </li>
              <li>
                <a
                  href="/admin/orders"
                  className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-blue-50 rounded-lg"
                >
                  <span className="text-xl">📋</span>
                  <span>Orders</span>
                </a>
              </li>
              <li>
                <a
                  href="/admin/items"
                  className="flex items-center gap-3 px-4 py-3 bg-blue-50 text-blue-600 rounded-lg"
                >
                  <span className="text-xl">📦</span>
                  <span>Items</span>
                </a>
              </li>
            </ul>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8 overflow-x-auto">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Items Management</h2>
            <p className="text-gray-600 mt-1">View and manage all inventory items</p>
          </div>

          {/* Tabs */}
          <div className="mb-6 border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('all')}
                className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                  activeTab === 'all'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                All Items
              </button>
              <button
                onClick={() => setActiveTab('add')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'add'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Add Item
              </button>
            </nav>
          </div>

          {/* All Items Tab */}
          {activeTab === 'all' && (
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SKU</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Damage Waiver</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">DAMAGE WAIVER FEE</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Daily Rate ($)</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hourly Rate ($)</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Qty</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Available Locations</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Orders</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {items.length === 0 ? (
                      <tr>
                        <td colSpan={13} className="px-6 py-4 text-center text-gray-500">
                          No items found
                        </td>
                      </tr>
                    ) : (
                      items.map((item) => (
                        <>
                          <tr key={item.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {item.id}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-900">
                              <span className="font-medium">{item.title}</span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {item.category}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-500 max-w-xs">
                              <div className="truncate" title={item.description}>
                                {item.description}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                              {item.sku || 'N/A'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                item.damageWaiverApplied 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-gray-100 text-gray-800'
                              }`}>
                                {item.damageWaiverApplied ? 'Yes' : 'No'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {item.damageWaiverApplied ? `$${item.damageWaiverFees.toFixed(2)}` : '-'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                              ${item.pricePerDay?.toFixed(2) || '0.00'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                              ${item.pricePerHour?.toFixed(2) || '0.00'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {item.availableQuantity}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-500">
                              {getAvailableLocationsDisplay(item)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {item.ordersCount || 0}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                              <div className="flex items-center gap-3">
                                <button
                                  onClick={() => handleEditClick(item)}
                                  className="text-blue-600 hover:text-blue-800 font-medium"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => handleDeleteItem(item.id, item.title)}
                                  className="text-red-600 hover:text-red-800 font-medium"
                                >
                                  Remove
                                </button>
                              </div>
                            </td>
                          </tr>
                          {editingItemId === item.id && (
                            <tr>
                              <td colSpan={13} className="px-6 py-4 bg-gray-50">
                                <div className="max-w-4xl">
                                  <h4 className="text-lg font-semibold text-gray-800 mb-4">Edit Item</h4>
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Title
                                      </label>
                                      <input
                                        type="text"
                                        value={editForm.title}
                                        onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                                        placeholder={item.title}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Category
                                      </label>
                                      <select
                                        value={editForm.category}
                                        onChange={(e) => setEditForm({...editForm, category: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                      >
                                        <option value={item.category}>{item.category}</option>
                                        {categories.filter(cat => cat.toLowerCase() !== item.category.toLowerCase()).map(cat => (
                                          <option key={cat} value={cat.toLowerCase()}>{cat}</option>
                                        ))}
                                      </select>
                                    </div>
                                    <div>
                                      <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Quantity
                                      </label>
                                      <input
                                        type="number"
                                        value={editForm.quantity}
                                        onChange={(e) => setEditForm({...editForm, quantity: e.target.value})}
                                        placeholder={item.availableQuantity.toString()}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Daily Rate ($)
                                      </label>
                                      <input
                                        type="number"
                                        value={editForm.dailyRate}
                                        onChange={(e) => setEditForm({...editForm, dailyRate: e.target.value})}
                                        placeholder={item.pricePerDay?.toString() || '0'}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Hourly Rate ($)
                                      </label>
                                      <input
                                        type="number"
                                        value={editForm.hourlyRate}
                                        onChange={(e) => setEditForm({...editForm, hourlyRate: e.target.value})}
                                        placeholder={item.pricePerHour?.toString() || '0'}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                      />
                                    </div>
                                    <div className="col-span-2">
                                      <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Description
                                      </label>
                                      <textarea
                                        value={editForm.description}
                                        onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                                        placeholder={item.description}
                                        rows={3}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                      />
                                    </div>
                                  </div>
                                  <div className="flex gap-3 mt-4">
                                    <button
                                      onClick={() => handleUpdateItem(item.id)}
                                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                                    >
                                      Update Item
                                    </button>
                                    <button
                                      onClick={handleCancelEdit}
                                      className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Add Item Tab */}
          {activeTab === 'add' && (
            <div className="bg-white rounded-lg shadow-md p-8">
              <h3 className="text-xl font-bold text-gray-800 mb-6">Add New Item</h3>
              <form onSubmit={handleAddItem}>
                <div className="space-y-6">
                  {/* Lender Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Lender Name <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={newItemForm.lenderName}
                      onChange={(e) => setNewItemForm({...newItemForm, lenderName: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">Please select a lender...</option>
                      <option value="lender1">Lender 1</option>
                      <option value="lender2">Lender 2</option>
                      <option value="lender3">Lender 3</option>
                    </select>
                  </div>

                  {/* Title */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={newItemForm.title}
                      onChange={(e) => setNewItemForm({...newItemForm, title: e.target.value})}
                      placeholder="Item name (Ex:Baby stroller)"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={newItemForm.category}
                      onChange={(e) => setNewItemForm({...newItemForm, category: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">Select a category...</option>
                      {categories.map(cat => (
                        <option key={cat} value={cat.toLowerCase()}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  {/* Item Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Item type
                    </label>
                    <div className="flex items-center">
                      <input
                        type="radio"
                        id="rental"
                        checked={newItemForm.itemType === 'rental'}
                        onChange={() => setNewItemForm({...newItemForm, itemType: 'rental'})}
                        className="mr-2"
                      />
                      <label htmlFor="rental" className="text-sm text-gray-700">Rental</label>
                    </div>
                  </div>

                  {/* Item Availability */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Item availability <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={newItemForm.itemAvailability}
                      onChange={(e) => {
                        setNewItemForm({
                          ...newItemForm, 
                          itemAvailability: e.target.value,
                          availableLocations: [],
                          unavailableLocations: []
                        });
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="Globally available">Globally available</option>
                      <option value="Only available in...">Only available in...</option>
                      <option value="Globally available except for...">Globally available except for...</option>
                      <option value="Globally unavailable">Globally unavailable</option>
                    </select>
                  </div>

                  {/* Conditional location selectors */}
                  {newItemForm.itemAvailability === 'Only available in...' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Available Cities <span className="text-red-500">*</span>
                      </label>
                      <div className="border border-gray-300 rounded-md p-3 max-h-48 overflow-y-auto">
                        {cities.map(city => (
                          <label key={city} className="flex items-center mb-2">
                            <input
                              type="checkbox"
                              checked={newItemForm.availableLocations.includes(city)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setNewItemForm({
                                    ...newItemForm,
                                    availableLocations: [...newItemForm.availableLocations, city]
                                  });
                                } else {
                                  setNewItemForm({
                                    ...newItemForm,
                                    availableLocations: newItemForm.availableLocations.filter(c => c !== city)
                                  });
                                }
                              }}
                              className="mr-2"
                            />
                            <span className="text-sm text-gray-700">{city}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  {newItemForm.itemAvailability === 'Globally available except for...' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Unavailable Cities
                      </label>
                      <div className="border border-gray-300 rounded-md p-3 max-h-48 overflow-y-auto">
                        {cities.map(city => (
                          <label key={city} className="flex items-center mb-2">
                            <input
                              type="checkbox"
                              checked={newItemForm.unavailableLocations.includes(city)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setNewItemForm({
                                    ...newItemForm,
                                    unavailableLocations: [...newItemForm.unavailableLocations, city]
                                  });
                                } else {
                                  setNewItemForm({
                                    ...newItemForm,
                                    unavailableLocations: newItemForm.unavailableLocations.filter(c => c !== city)
                                  });
                                }
                              }}
                              className="mr-2"
                            />
                            <span className="text-sm text-gray-700">{city}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Available to sell */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Available to sell
                    </label>
                    <input
                      type="checkbox"
                      checked={newItemForm.availableToSell}
                      onChange={(e) => setNewItemForm({...newItemForm, availableToSell: e.target.checked})}
                      className="w-4 h-4 text-blue-600"
                    />
                  </div>

                  {/* Item description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Item description
                    </label>
                    <textarea
                      value={newItemForm.description}
                      onChange={(e) => setNewItemForm({...newItemForm, description: e.target.value})}
                      rows={6}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Item summary */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Item summary
                    </label>
                    <div className="space-y-2">
                      {newItemForm.itemSummary.map((item, index) => (
                        <input
                          key={index}
                          type="text"
                          value={item}
                          onChange={(e) => {
                            const newSummary = [...newItemForm.itemSummary];
                            newSummary[index] = e.target.value;
                            setNewItemForm({...newItemForm, itemSummary: newSummary});
                          }}
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      ))}
                    </div>
                  </div>

                  {/* Delivery type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Delivery type
                    </label>
                    <select
                      value={newItemForm.deliveryType}
                      onChange={(e) => setNewItemForm({...newItemForm, deliveryType: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="All">All</option>
                      <option value="Pickup">Pickup</option>
                      <option value="Delivery">Delivery</option>
                    </select>
                  </div>

                  {/* Enable damage waiver */}
                  <div>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={newItemForm.enableDamageWaiver}
                        onChange={(e) => setNewItemForm({...newItemForm, enableDamageWaiver: e.target.checked, damageWaiverFee: e.target.checked ? newItemForm.damageWaiverFee : ''})}
                        className="w-4 h-4 text-blue-600 mr-2"
                      />
                      <span className="text-sm font-medium text-gray-700">Enable damage waiver</span>
                    </label>
                  </div>

                  {/* Damage waiver fee - Only show when enabled */}
                  {newItemForm.enableDamageWaiver && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Damage waiver fee ($)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={newItemForm.damageWaiverFee}
                        onChange={(e) => handleNumberInput(e.target.value, 'damageWaiverFee')}
                        placeholder="Enter damage waiver fee (Ex: 2.00)"
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                  )}

                  {/* Current quantity */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Current quantity <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={newItemForm.quantity}
                      onChange={(e) => handleNumberInput(e.target.value, 'quantity')}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  {/* Daily Rate */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Daily Rate (in $) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={newItemForm.dailyRate}
                      onChange={(e) => handleNumberInput(e.target.value, 'dailyRate')}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  {/* Hourly rate */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Hourly rate (in $) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={newItemForm.hourlyRate}
                      onChange={(e) => handleNumberInput(e.target.value, 'hourlyRate')}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  {/* Add item button */}
                  <div className="pt-4 flex justify-end">
                    <button
                      type="submit"
                      className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-md transition-colors"
                    >
                      Add Item
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
