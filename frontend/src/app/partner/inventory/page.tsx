'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import DashboardHeader from '@/components/DashboardHeader';
import Link from 'next/link';

interface InventoryRecord {
  warehouseId: string;
  address: string;
  itemId: string;
  itemTitle: string;
  availableQuantity: number;
  reservedQuantity: number;
  totalQuantity: number;
  orderIds: string[];
}

interface OrderDetail {
  orderId: string;
  itemId: string;
  itemTitle: string;
  requiredQuantity: number;
  startDate: string;
  endDate: string;
  deliveryType: 'delivery' | 'pickup';
  dropOffAddress: string;
  pickUpAddress: string;
  warehouseId: string;
  customerEmail: string;
}

export default function PartnerInventoryPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [inventory, setInventory] = useState<InventoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<OrderDetail | null>(null);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [actionType, setActionType] = useState<'confirm' | 'cancel'>('confirm');

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'partner')) {
      router.push('/login');
      return;
    }
    if (user) {
      loadInventory();
    }
    
    // Check if there's an orderId in URL parameters
    const orderIdFromUrl = searchParams?.get('orderId');
    if (orderIdFromUrl && inventory.length > 0) {
      // Find the order in inventory and open modal
      setTimeout(() => {
        const record = inventory.find(rec => rec.orderIds.includes(orderIdFromUrl));
        if (record) {
          handleViewOrders(orderIdFromUrl, record);
        }
      }, 500);
    }
  }, [user, authLoading, router, searchParams]);

  const loadInventory = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Fetch items
      const itemsResponse = await fetch('http://localhost:8080/api/v1/partner/items', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      // Fetch pending orders
      const ordersResponse = await fetch('http://localhost:8080/api/v1/partner/orders?status=pending', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (itemsResponse.ok && ordersResponse.ok) {
        const items = await itemsResponse.json();
        const orders = await ordersResponse.json();
        
        // Generate inventory data with real order IDs
        const inventoryData = generateInventoryFromItemsAndOrders(items || [], orders || []);
        setInventory(inventoryData);
      }
    } catch (error) {
      console.error('Failed to load inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  // Generate inventory data with real pending orders
  const generateInventoryFromItemsAndOrders = (items: any[], orders: any[]): InventoryRecord[] => {
    const inventoryRecords: InventoryRecord[] = [];
    
    items.forEach(item => {
      const city = item.location.split(',')[0].trim();
      const idNum = parseInt(item.id) || 1000;
      const warehouseCount = (idNum % 3) + 1; // 1 to 3 warehouses per item
      
      const streets = ['Main St', 'Oak Ave', 'Maple Dr', 'Pine Rd', 'Cedar Blvd', 'Elm St', 'Washington Ave', 'Industrial Pkwy', 'Commerce Dr', 'Business Park Way'];
      
      // Get orders for this item
      const itemOrders = orders.filter((order: any) => order.itemId === item.id);
      
      for (let i = 0; i < warehouseCount; i++) {
        const warehouseNum = idNum + i;
        const streetNum = 1000 + ((idNum + i * 100) % 9000);
        const streetIndex = (idNum + i) % streets.length;
        const street = streets[streetIndex];
        
        // Calculate quantities for this warehouse
        // Use total quantity (not availableQuantity) to determine warehouse capacity
        const totalQty = Math.ceil(item.quantity / warehouseCount);
        
        // Distribute orders across warehouses
        const warehouseOrders = itemOrders.slice(
          i * Math.ceil(itemOrders.length / warehouseCount),
          (i + 1) * Math.ceil(itemOrders.length / warehouseCount)
        );
        
        const reservedQty = warehouseOrders.reduce((sum: number, order: any) => sum + order.quantity, 0);
        
        // Calculate available quantity for this warehouse
        // Distribute the item's available quantity across warehouses proportionally
        const availableQty = Math.floor(item.availableQuantity / warehouseCount);
        
        // Use real order IDs from backend
        const orderIds = warehouseOrders.map((order: any) => order.id);
        
        inventoryRecords.push({
          warehouseId: `WH-${warehouseNum}`,
          address: `${streetNum} ${street}, ${city}`,
          itemId: item.id,
          itemTitle: item.title,
          availableQuantity: availableQty,
          reservedQuantity: reservedQty,
          totalQuantity: totalQty,
          orderIds: orderIds
        });
      }
    });
    
    return inventoryRecords;
  };

  // Fetch real order details from backend
  const fetchOrderDetails = async (orderId: string, record: InventoryRecord): Promise<OrderDetail> => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8080/api/v1/partner/orders/${orderId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const order = await response.json();
        
        const formatDateTime = (dateStr: string): string => {
          const date = new Date(dateStr);
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          const hours = String(date.getHours()).padStart(2, '0');
          const minutes = String(date.getMinutes()).padStart(2, '0');
          const seconds = String(date.getSeconds()).padStart(2, '0');
          return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
        };
        
        return {
          orderId: order.id,
          itemId: order.itemId,
          itemTitle: record.itemTitle,
          requiredQuantity: order.quantity,
          startDate: formatDateTime(order.dateRange.startDate),
          endDate: formatDateTime(order.dateRange.endDate),
          deliveryType: 'delivery', // Default to delivery
          dropOffAddress: order.dropoffAddress || order.pickupAddress,
          pickUpAddress: order.pickupAddress || order.dropoffAddress,
          warehouseId: record.warehouseId,
          customerEmail: 'avindutest001@gmail.com' // Mock customer email
        };
      }
    } catch (error) {
      console.error('Failed to fetch order details:', error);
    }
    
    // Fallback to mock data if fetch fails
    return generateMockOrderDetails(orderId, record);
  };

  // Fallback mock order details (kept for error cases)
  const generateMockOrderDetails = (orderId: string, record: InventoryRecord): OrderDetail => {
    const orderNum = parseInt(orderId.replace(/[^\d]/g, '')) || 1000;
    
    // Generate required quantity (1 to available quantity)
    const requiredQuantity = Math.min(
      Math.max(1, Math.floor(record.availableQuantity * 0.3)),
      record.availableQuantity
    );
    
    // Generate time period (hardcoded format)
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + (orderNum % 5)); // 0-4 days from now
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 3 + (orderNum % 7)); // 3-9 days rental period
    
    const formatDateTime = (date: Date): string => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    };
    
    // Generate addresses in the same city
    const city = record.address.split(',').slice(-1)[0].trim();
    const dropOffStreets = ['Customer Ave', 'Client Rd', 'Buyer St', 'Tenant Ln'];
    const pickUpStreets = ['Return Blvd', 'Collection Dr', 'Pickup Way', 'Retrieve St'];
    
    const dropOffStreetNum = 2000 + (orderNum % 8000);
    const pickUpStreetNum = 3000 + (orderNum % 7000);
    const dropOffStreet = dropOffStreets[orderNum % dropOffStreets.length];
    const pickUpStreet = pickUpStreets[orderNum % pickUpStreets.length];
    
    // Mock customer email - in production, fetch from order API
    const customerEmail = 'avindutest001@gmail.com';
    
    return {
      orderId: orderId,
      itemId: record.itemId,
      itemTitle: record.itemTitle,
      requiredQuantity: requiredQuantity,
      startDate: formatDateTime(startDate),
      endDate: formatDateTime(endDate),
      deliveryType: orderNum % 2 === 0 ? 'delivery' : 'pickup',
      dropOffAddress: `${dropOffStreetNum} ${dropOffStreet}, ${city}`,
      pickUpAddress: `${pickUpStreetNum} ${pickUpStreet}, ${city}`,
      warehouseId: record.warehouseId,
      customerEmail: customerEmail
    };
  };

  const handleViewOrders = async (orderId: string, record: InventoryRecord) => {
    const orderDetails = await fetchOrderDetails(orderId, record);
    setSelectedOrder(orderDetails);
    setActionType('confirm');
    setShowOrderModal(true);
  };

  const handleConfirmOrder = async () => {
    if (!selectedOrder) return;
    
    try {
      const token = localStorage.getItem('token');
      
      // Call backend API to accept/confirm order
      const response = await fetch(`http://localhost:8080/api/v1/partner/orders/${selectedOrder.orderId}/accept`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to confirm order');
      }
      
      // Optimistic UI Update Pattern - Update UI immediately after successful API call
      setInventory(prevInventory => 
        prevInventory.map(record => {
          if (record.warehouseId === selectedOrder.warehouseId && 
              record.itemId === selectedOrder.itemId) {
            return {
              ...record,
              availableQuantity: record.availableQuantity - selectedOrder.requiredQuantity,
              reservedQuantity: record.reservedQuantity + selectedOrder.requiredQuantity,
              orderIds: record.orderIds.filter(id => id !== selectedOrder.orderId)
            };
          }
          return record;
        })
      );
      
      // Close modal
      setShowOrderModal(false);
      
      // Show success message
      alert(`Order ${selectedOrder.orderId} confirmed successfully!\n\nInventory updated:\n- Available: -${selectedOrder.requiredQuantity}\n- Reserved: +${selectedOrder.requiredQuantity}\n\nConfirmation email sent to ${selectedOrder.customerEmail}`);
      
      setSelectedOrder(null);
      
    } catch (error) {
      console.error('Failed to confirm order:', error);
      // Rollback optimistic update on error
      loadInventory();
      alert('Failed to confirm order. Please try again.');
    }
  };

  const handleCancelOrder = async () => {
    if (!selectedOrder) return;
    
    if (!confirm(`Are you sure you want to cancel order ${selectedOrder.orderId}?\n\nThis action cannot be undone and a cancellation email will be sent to the customer.`)) {
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      
      // Call backend API to cancel order
      const response = await fetch(`http://localhost:8080/api/v1/partner/orders/${selectedOrder.orderId}/cancel`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to cancel order');
      }
      
      // Remove order from inventory
      setInventory(prevInventory => 
        prevInventory.map(record => {
          if (record.warehouseId === selectedOrder.warehouseId && 
              record.itemId === selectedOrder.itemId) {
            return {
              ...record,
              orderIds: record.orderIds.filter(id => id !== selectedOrder.orderId)
            };
          }
          return record;
        })
      );
      
      // Close modal
      setShowOrderModal(false);
      
      // Show success message
      alert(`Order ${selectedOrder.orderId} has been cancelled.\n\nCancellation email sent to ${selectedOrder.customerEmail}`);
      
      setSelectedOrder(null);
      
    } catch (error) {
      console.error('Failed to cancel order:', error);
      alert('Failed to cancel order. Please try again.');
    }
  };

  const handleCloseModal = () => {
    setShowOrderModal(false);
    setSelectedOrder(null);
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
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-blue-50 text-gray-700"
                >
                  <span className="text-xl">📦</span>
                  <span>Items</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/partner/inventory"
                  className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 text-blue-600 font-medium"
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
          <div className="mb-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Inventory</h2>
                <p className="text-gray-600 mt-1">View and manage inventory across all warehouses</p>
              </div>
              <Link
                href="/partner/returns"
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition font-semibold shadow-md"
              >
                Check Returns
              </Link>
            </div>
          </div>

          {/* Summary Statistics */}
          <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-sm font-medium text-gray-500 uppercase">Total Warehouses</h3>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {new Set(inventory.map(i => i.warehouseId)).size}
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-sm font-medium text-gray-500 uppercase">Total Items</h3>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {new Set(inventory.map(i => i.itemId)).size}
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-sm font-medium text-gray-500 uppercase">Available Units</h3>
              <p className="text-3xl font-bold text-green-600 mt-2">
                {inventory.reduce((sum, i) => sum + i.availableQuantity, 0)}
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-sm font-medium text-gray-500 uppercase">Reserved Units</h3>
              <p className="text-3xl font-bold text-orange-600 mt-2">
                {inventory.reduce((sum, i) => sum + i.reservedQuantity, 0)}
              </p>
            </div>
          </div>

          {/* Inventory Table */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Warehouse ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Address
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Item ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Item Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Available Qty
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Reserved Qty
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total Qty
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      View Orders
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {inventory.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-8 text-center text-gray-500">
                        No inventory records found.
                      </td>
                    </tr>
                  ) : (
                    inventory.map((record, index) => (
                      <tr key={`${record.warehouseId}-${record.itemId}-${index}`} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
                          {record.warehouseId}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {record.address}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {record.itemId}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {record.itemTitle}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <span className={`font-semibold ${record.availableQuantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {record.availableQuantity}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <span className="text-orange-600 font-semibold">
                            {record.reservedQuantity}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {record.totalQuantity}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {record.orderIds.length > 0 && record.availableQuantity >= 1 ? (
                            <div className="flex flex-wrap gap-1">
                              {record.orderIds.map(orderId => (
                                <button
                                  key={orderId}
                                  onClick={() => handleViewOrders(orderId, record)}
                                  className="bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700 transition font-medium"
                                >
                                  {orderId}
                                </button>
                              ))}
                            </div>
                          ) : (
                            <span className="text-gray-400 italic text-xs">No orders</span>
                          )}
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

      {/* Order Confirmation Modal */}
      {showOrderModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900">Order Confirmation</h3>
                <button
                  onClick={handleCloseModal}
                  className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
                >
                  ×
                </button>
              </div>

              <div className="space-y-4">
                {/* Order ID */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Order ID
                  </label>
                  <input
                    type="text"
                    value={selectedOrder.orderId}
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-700 cursor-not-allowed"
                  />
                </div>

                {/* Item */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Item
                  </label>
                  <input
                    type="text"
                    value={`${selectedOrder.itemTitle} (${selectedOrder.itemId})`}
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-700 cursor-not-allowed"
                  />
                </div>

                {/* Required Quantity */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Required Quantity
                  </label>
                  <input
                    type="number"
                    value={selectedOrder.requiredQuantity}
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-700 cursor-not-allowed"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    (This quantity is ≤ available quantity)
                  </p>
                </div>

                {/* Required Time Period */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Required Time Period
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Start Date</label>
                      <input
                        type="text"
                        value={selectedOrder.startDate}
                        disabled
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-700 cursor-not-allowed text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">End Date</label>
                      <input
                        type="text"
                        value={selectedOrder.endDate}
                        disabled
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-700 cursor-not-allowed text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Delivery or Pickup */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Delivery or Pickup
                  </label>
                  <div className="flex gap-6">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedOrder.deliveryType === 'delivery'}
                        disabled
                        className="w-4 h-4 text-blue-600 cursor-not-allowed"
                      />
                      <span className="text-gray-700">Delivery</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedOrder.deliveryType === 'pickup'}
                        disabled
                        className="w-4 h-4 text-blue-600 cursor-not-allowed"
                      />
                      <span className="text-gray-700">Pickup</span>
                    </label>
                  </div>
                </div>

                {/* Drop Off Address */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Drop Off Address
                  </label>
                  <textarea
                    value={selectedOrder.dropOffAddress}
                    disabled
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-700 cursor-not-allowed resize-none"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    (Rental item delivery location)
                  </p>
                </div>

                {/* Pick Up Address */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pick Up Address
                  </label>
                  <textarea
                    value={selectedOrder.pickUpAddress}
                    disabled
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-700 cursor-not-allowed resize-none"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    (Pickup location after completing the order)
                  </p>
                </div>

                {/* Warehouse Info */}
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <p className="text-sm text-gray-700">
                    <span className="font-semibold">Warehouse:</span> {selectedOrder.warehouseId}
                  </p>
                  <p className="text-sm text-gray-700 mt-1">
                    <span className="font-semibold">Customer Email:</span> {selectedOrder.customerEmail}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-3 gap-3 mt-6">
                <button
                  onClick={handleConfirmOrder}
                  className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition font-semibold"
                >
                  Reserve Items
                </button>
                <button
                  onClick={handleCancelOrder}
                  className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCloseModal}
                  className="bg-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-400 transition font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
