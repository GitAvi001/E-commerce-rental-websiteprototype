'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import DashboardHeader from '@/components/DashboardHeader';
import Link from 'next/link';

interface Warehouse {
  id: string;
  address: string;
}

interface Item {
  id: string;
  title: string;
  description: string;
  image: string;
  ratings: number;
  availableQuantity: number;
  totalOrders: number;
  location: string;
  pricePerDay: number;
  category: string;
  partnerId?: string;
  warehouses?: Warehouse[];
}

export default function PartnerItemsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image: '',
    availableQuantity: '',
    pricePerDay: '',
    category: '',
    location: '',
    selectedWarehouses: [] as string[]
  });

  // Category options matching the home page categories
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

  // Mock warehouse data - same warehouses available for all items
  const availableWarehouses = [
    { id: 'WH-1001', name: '2003 Pine Rd, Orlando', city: 'Orlando, FL' },
    { id: 'WH-1002', name: '2103 Cedar Blvd, Orlando', city: 'Orlando, FL' },
    { id: 'WH-1003', name: '2005 Elm St, Orlando', city: 'Orlando, FL' },
    { id: 'WH-1004', name: '2002 Elm St, Miami', city: 'Miami, FL' },
    { id: 'WH-1005', name: '2004 Oak Ave, Miami', city: 'Miami, FL' },
    { id: 'WH-2001', name: '3000 Industrial Pkwy, Tampa', city: 'Tampa, FL' },
    { id: 'WH-2002', name: '3100 Commerce Dr, Tampa', city: 'Tampa, FL' },
  ];

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'partner')) {
      router.push('/login');
      return;
    }
    if (user) {
      loadItems();
    }
  }, [user, authLoading, router]);

  // Helper function to get category info
  const getCategoryInfo = (categoryId: string) => {
    return categories.find(cat => cat.id === categoryId);
  };

  const loadItems = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8080/api/v1/partner/items', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        // Add mock warehouse data to each item
        const itemsWithWarehouses = (data || []).map((item: Item) => ({
          ...item,
          warehouses: generateMockWarehouses(item.location, item.id)
        }));
        setItems(itemsWithWarehouses);
      }
    } catch (error) {
      console.error('Failed to load items:', error);
    } finally {
      setLoading(false);
    }
  };

  // Generate mock warehouse data based on item location
  const generateMockWarehouses = (location: string, itemId: string): Warehouse[] => {
    const city = location.split(',')[0].trim(); // Extract city from location
    
    // Use item ID to determine warehouse count (consistent for same item)
    const idNum = parseInt(itemId) || 1000;
    const warehouseCount = (idNum % 3) + 1; // 1 to 3 warehouses per item
    
    const warehouses: Warehouse[] = [];
    const streets = ['Main St', 'Oak Ave', 'Maple Dr', 'Pine Rd', 'Cedar Blvd', 'Elm St', 'Washington Ave', 'Industrial Pkwy', 'Commerce Dr', 'Business Park Way'];
    
    for (let i = 0; i < warehouseCount; i++) {
      const warehouseNum = idNum + i;
      const streetNum = 1000 + ((idNum + i * 100) % 9000);
      const streetIndex = (idNum + i) % streets.length;
      const street = streets[streetIndex];
      
      warehouses.push({
        id: `WH-${warehouseNum}`,
        address: `${streetNum} ${street}, ${city}`
      });
    }
    
    return warehouses;
  };

  const handleAddClick = () => {
    setShowAddForm(true);
    setEditingItem(null);
    setFormData({
      title: '',
      description: '',
      image: '',
      availableQuantity: '',
      pricePerDay: '',
      category: '',
      location: '',
      selectedWarehouses: []
    });
  };

  const handleEditClick = (item: Item) => {
    setEditingItem(item);
    setShowAddForm(true);
    
    // Extract warehouse IDs from item's warehouses
    const warehouseIds = item.warehouses?.map(w => w.id) || [];
    
    setFormData({
      title: item.title,
      description: item.description,
      image: item.image,
      availableQuantity: item.availableQuantity.toString(),
      pricePerDay: item.pricePerDay.toString(),
      category: item.category,
      location: item.location,
      selectedWarehouses: warehouseIds
    });
  };

  const handleWarehouseToggle = (warehouseId: string) => {
    setFormData(prev => {
      const isSelected = prev.selectedWarehouses.includes(warehouseId);
      return {
        ...prev,
        selectedWarehouses: isSelected
          ? prev.selectedWarehouses.filter(id => id !== warehouseId)
          : [...prev.selectedWarehouses, warehouseId]
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token');
      const url = editingItem 
        ? `http://localhost:8080/api/v1/partner/items/${editingItem.id}`
        : 'http://localhost:8080/api/v1/partner/items';
      
      const method = editingItem ? 'PUT' : 'POST';
      
      // Map selected warehouse IDs to warehouse objects
      const selectedWarehouseObjects = availableWarehouses
        .filter(wh => formData.selectedWarehouses.includes(wh.id))
        .map(wh => ({
          id: wh.id,
          address: wh.name
        }));
      
      // Convert string values to numbers for API
      const submitData = {
        title: formData.title,
        description: formData.description,
        image: formData.image,
        category: formData.category,
        location: formData.location,
        availableQuantity: parseInt(formData.availableQuantity) || 0,
        pricePerDay: parseInt(formData.pricePerDay) || 0,
        quantity: parseInt(formData.availableQuantity) || 0, // Set quantity same as availableQuantity
        warehouses: selectedWarehouseObjects
      };
      
      console.log('Submitting data:', submitData);
      
      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(submitData)
      });

      console.log('Response status:', response.status);
      const responseData = await response.json();
      console.log('Response data:', responseData);

      if (response.ok) {
        setShowAddForm(false);
        setEditingItem(null);
        loadItems(); // Reload the items list
        alert(editingItem ? 'Item updated successfully!' : 'Item added successfully!');
      } else {
        alert(`Failed to save item: ${responseData.message || responseData.error || 'Please try again.'}`);
      }
    } catch (error) {
      console.error('Error saving item:', error);
      alert('Failed to save item. Please try again.');
    }
  };

  const handleCancel = () => {
    setShowAddForm(false);
    setEditingItem(null);
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader currentDashboard="partner" />

      <div className="max-w-7xl mx-auto flex">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-lg min-h-screen">
          <nav className="p-4">
            <ul className="space-y-2">
              <li>
                <Link
                  href="/partner"
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-blue-50 text-gray-700"
                >
                  <span className="text-xl">🏠</span>
                  <span>Dashboard</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/partner/orders"
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-blue-50 text-gray-700"
                >
                  <span className="text-xl">📋</span>
                  <span>Orders</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/partner/items"
                  className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 text-blue-600 font-medium"
                >
                  <span className="text-xl">📦</span>
                  <span>Items</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/partner/inventory"
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-blue-50 text-gray-700"
                >
                  <span className="text-xl">📊</span>
                  <span>Inventory</span>
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8">
          <div className="mb-6 flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">My Items</h2>
            <button
              onClick={handleAddClick}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition font-medium"
            >
              + Add Item
            </button>
          </div>

          {/* Add/Edit Form Modal */}
          {showAddForm && (
            <div className="mb-6 bg-white rounded-lg shadow-lg p-6 border-2 border-blue-200">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                {editingItem ? 'Edit Item' : 'Add New Item'}
              </h3>
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Item title"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category *
                    </label>
                    <select
                      required
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select a category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.icon} {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Item description"
                    rows={3}
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Image URL *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="https://example.com/image.jpg"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Available Quantity *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.availableQuantity}
                      onChange={(e) => setFormData({ ...formData, availableQuantity: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price Per Day *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="1"
                      value={formData.pricePerDay}
                      onChange={(e) => setFormData({ ...formData, pricePerDay: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Location *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="City, State"
                    />
                  </div>
                </div>

                {/* Warehouse Selection */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Warehouses *
                  </label>
                  <div className="border border-gray-300 rounded-lg p-4 max-h-60 overflow-y-auto bg-gray-50">
                    {availableWarehouses.length === 0 ? (
                      <p className="text-gray-500 text-sm">No warehouses available</p>
                    ) : (
                      <div className="space-y-2">
                        {availableWarehouses.map((warehouse) => (
                          <label
                            key={warehouse.id}
                            className="flex items-start gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 cursor-pointer transition"
                          >
                            <input
                              type="checkbox"
                              checked={formData.selectedWarehouses.includes(warehouse.id)}
                              onChange={() => handleWarehouseToggle(warehouse.id)}
                              className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                            />
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-blue-600">{warehouse.id}</span>
                                <span className="text-xs text-gray-500">({warehouse.city})</span>
                              </div>
                              <p className="text-sm text-gray-700 mt-1">{warehouse.name}</p>
                            </div>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                  {formData.selectedWarehouses.length > 0 && (
                    <p className="text-sm text-blue-600 mt-2">
                      ✓ {formData.selectedWarehouses.length} warehouse(s) selected
                    </p>
                  )}
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition font-medium"
                  >
                    {editingItem ? 'Update Item' : 'Add Item'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400 transition font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Items Table */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Title
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Description
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Image
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Current Rating
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Available Qty
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Completed Orders
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Available City
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Available Warehouse
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={11} className="px-6 py-8 text-center text-gray-500">
                        No items found. Click "Add Item" to create your first item.
                      </td>
                    </tr>
                  ) : (
                    items.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {item.id}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {item.title}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                          {item.description}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {getCategoryInfo(item.category) ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-blue-100 text-blue-800 font-medium">
                              <span>{getCategoryInfo(item.category)?.icon}</span>
                              <span>{getCategoryInfo(item.category)?.name}</span>
                            </span>
                          ) : (
                            <span className="text-gray-500">{item.category || 'N/A'}</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="h-12 w-12 object-cover rounded"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://via.placeholder.com/50';
                            }}
                          />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div className="flex items-center">
                            <span className="text-yellow-500 mr-1">⭐</span>
                            {(item.ratings || 0).toFixed(1)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.availableQuantity}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.totalOrders}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {item.location}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          <div className="space-y-1">
                            {item.warehouses && item.warehouses.length > 0 ? (
                              item.warehouses.map((warehouse) => (
                                <div key={warehouse.id} className="flex items-start gap-2">
                                  <span className="font-semibold text-blue-600 whitespace-nowrap">
                                    {warehouse.id}:
                                  </span>
                                  <span className="text-gray-700">
                                    {warehouse.address}
                                  </span>
                                </div>
                              ))
                            ) : (
                              <span className="text-gray-400 italic">No warehouses</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <button
                            onClick={() => handleEditClick(item)}
                            className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700 transition font-medium"
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
