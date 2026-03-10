'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import DashboardHeader from '@/components/DashboardHeader';
import Link from 'next/link';

interface ReturnItem {
  orderId: string;
  itemId: string;
  itemTitle: string;
  warehouseId: string;
  totalQuantity: number;
  returningQuantity: number;
  customerPhone: string;
  customerEmail: string;
  completedDate: string;
  conditionTest: 'pending' | 'in-progress' | 'completed';
  goodQuantity: number;
  damagedQuantity: number;
  conditionChecks: ConditionCheck[];
  checkedBy: string;
}

interface ConditionCheck {
  itemNumber: number;
  status: 'pending' | 'good' | 'damaged';
  notes: string;
}

export default function ReturnsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [completedOrders, setCompletedOrders] = useState<ReturnItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReturn, setSelectedReturn] = useState<ReturnItem | null>(null);
  const [showCheckModal, setShowCheckModal] = useState(false);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'partner')) {
      router.push('/login');
      return;
    }
    if (user) {
      loadCompletedOrders();
    }
  }, [user, authLoading, router]);

  const loadCompletedOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Load persisted return checks from localStorage
      const savedChecks = localStorage.getItem('returnChecks');
      const persistedChecks = savedChecks ? JSON.parse(savedChecks) : {};
      
      // Fetch completed orders
      const response = await fetch('http://localhost:8080/api/v1/partner/orders?status=completed', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const orders = await response.json();
        
        // Transform orders to return items format
        const returnItems = await Promise.all(
          orders.map(async (order: any) => {
            // Fetch item details
            const itemResponse = await fetch(`http://localhost:8080/api/v1/items/${order.itemId}`, {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            const item = itemResponse.ok ? await itemResponse.json() : null;
            
            // Generate warehouse ID based on order
            const warehouseId = `WH-${parseInt(order.itemId) + (parseInt(order.id.replace(/[^\d]/g, '')) % 3)}`;
            
            // Check if this order has persisted check data
            const persistedData = persistedChecks[order.id];
            
            // Initialize condition checks for each item
            const conditionChecks: ConditionCheck[] = persistedData?.conditionChecks || 
              Array.from({ length: order.quantity }, (_, i) => ({
                itemNumber: i + 1,
                status: 'pending',
                notes: ''
              }));
            
            return {
              orderId: order.id,
              itemId: order.itemId,
              itemTitle: item?.title || 'Unknown Item',
              warehouseId: warehouseId,
              totalQuantity: order.quantity,
              returningQuantity: order.quantity,
              customerPhone: '+1 (407) 555-0123', // Mock data - same customer
              customerEmail: 'avindutest001@gmail.com',
              completedDate: order.createdAt,
              conditionTest: persistedData?.conditionTest || 'pending',
              goodQuantity: persistedData?.goodQuantity || 0,
              damagedQuantity: persistedData?.damagedQuantity || 0,
              conditionChecks: conditionChecks,
              checkedBy: persistedData?.checkedBy || ''
            };
          })
        );
        
        setCompletedOrders(returnItems);
      }
    } catch (error) {
      console.error('Failed to load completed orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartConditionCheck = (returnItem: ReturnItem) => {
    // Update status to in-progress
    setCompletedOrders(prev => 
      prev.map(item => 
        item.orderId === returnItem.orderId 
          ? { ...item, conditionTest: 'in-progress' }
          : item
      )
    );
    
    setSelectedReturn({ ...returnItem, conditionTest: 'in-progress' });
    setShowCheckModal(true);
  };

  const updateConditionCheck = (itemNumber: number, status: 'good' | 'damaged', notes: string) => {
    if (!selectedReturn) return;
    
    const updatedChecks = selectedReturn.conditionChecks.map(check => 
      check.itemNumber === itemNumber 
        ? { ...check, status, notes }
        : check
    );
    
    const goodCount = updatedChecks.filter(c => c.status === 'good').length;
    const damagedCount = updatedChecks.filter(c => c.status === 'damaged').length;
    const allChecked = updatedChecks.every(c => c.status !== 'pending');
    
    setSelectedReturn({
      ...selectedReturn,
      conditionChecks: updatedChecks,
      goodQuantity: goodCount,
      damagedQuantity: damagedCount,
      conditionTest: allChecked ? 'completed' : 'in-progress'
    });
  };

  const handleSaveConditionCheck = () => {
    if (!selectedReturn) return;
    
    const allChecked = selectedReturn.conditionChecks.every(check => check.status !== 'pending');
    if (!allChecked) {
      alert('Please check the condition of all items before saving.');
      return;
    }
    
    // Update the order in the list with completed condition check
    const updatedOrders = completedOrders.map(item => 
      item.orderId === selectedReturn.orderId 
        ? {
            ...item,
            conditionTest: 'completed' as 'completed',
            goodQuantity: selectedReturn.goodQuantity,
            damagedQuantity: selectedReturn.damagedQuantity,
            returningQuantity: selectedReturn.goodQuantity, // Only good items will be returned
            conditionChecks: selectedReturn.conditionChecks,
            checkedBy: selectedReturn.checkedBy
          }
        : item
    );
    
    setCompletedOrders(updatedOrders);
    
    // Persist to localStorage
    const savedChecks = localStorage.getItem('returnChecks');
    const persistedChecks = savedChecks ? JSON.parse(savedChecks) : {};
    
    persistedChecks[selectedReturn.orderId] = {
      conditionTest: 'completed',
      goodQuantity: selectedReturn.goodQuantity,
      damagedQuantity: selectedReturn.damagedQuantity,
      conditionChecks: selectedReturn.conditionChecks,
      checkedBy: selectedReturn.checkedBy
    };
    
    localStorage.setItem('returnChecks', JSON.stringify(persistedChecks));
    
    alert(`Condition check completed!\n\n✓ ${selectedReturn.goodQuantity} items in good condition\n✗ ${selectedReturn.damagedQuantity} items damaged\n\nReturning quantity updated to ${selectedReturn.goodQuantity} items.`);
    
    setShowCheckModal(false);
    setSelectedReturn(null);
  };

  const handleReturnToWarehouse = async (returnItem: ReturnItem) => {
    if (returnItem.conditionTest !== 'completed') {
      alert('Please complete the condition test before returning items to warehouse.');
      return;
    }
    
    if (!confirm(
      `Return to Warehouse:\n\n` +
      `Order ID: ${returnItem.orderId}\n` +
      `Item: ${returnItem.itemTitle}\n` +
      `Warehouse: ${returnItem.warehouseId}\n\n` +
      `Good Condition: ${returnItem.goodQuantity} items\n` +
      `Damaged: ${returnItem.damagedQuantity} items\n\n` +
      `${returnItem.returningQuantity} items will be added to available inventory.\n\n` +
      `Continue?`
    )) {
      return;
    }
    
    setProcessing(true);
    
    try {
      const token = localStorage.getItem('token');
      
      const requestData = {
        orderId: returnItem.orderId,
        itemId: returnItem.itemId,
        warehouseId: returnItem.warehouseId,
        goodQuantity: returnItem.goodQuantity,
        damagedQuantity: returnItem.damagedQuantity,
        conditionChecks: returnItem.conditionChecks
      };
      
      console.log('Sending return request:', requestData);
      
      // Send return processing request to backend
      const response = await fetch('http://localhost:8080/api/v1/partner/orders/process-return', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestData)
      });
      
      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers.get('content-type'));
      
      if (response.ok) {
        alert(
          `✅ Return processed successfully!\n\n` +
          `Added to available inventory: ${returnItem.returningQuantity} items\n` +
          `Marked as damaged: ${returnItem.damagedQuantity} items\n\n` +
          `Warehouse ${returnItem.warehouseId} inventory has been updated.`
        );
        
        // Remove from completed orders list
        setCompletedOrders(prev => prev.filter(item => item.orderId !== returnItem.orderId));
        
        // Remove from localStorage
        const savedChecks = localStorage.getItem('returnChecks');
        if (savedChecks) {
          const persistedChecks = JSON.parse(savedChecks);
          delete persistedChecks[returnItem.orderId];
          localStorage.setItem('returnChecks', JSON.stringify(persistedChecks));
        }
      } else {
        // Get error details from response
        let errorMessage = 'Failed to process return';
        // Clone the response so we can read it multiple times if needed
        const clonedResponse = response.clone();
        try {
          const errorData = await response.json();
          console.error('Backend error:', errorData);
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (parseError) {
          // If JSON parsing fails, try to get text from the cloned response
          try {
            const errorText = await clonedResponse.text();
            console.error('Backend error (text):', errorText);
            errorMessage = errorText || errorMessage;
          } catch (textError) {
            console.error('Could not read error response:', textError);
          }
        }
        throw new Error(errorMessage);
      }
    } catch (error: any) {
      console.error('Failed to process return:', error);
      alert(`Failed to process return: ${error.message || 'Please try again.'}`);
    } finally {
      setProcessing(false);
    }
  };

  const handleCloseModal = () => {
    if (processing) return;
    
    if (selectedReturn && selectedReturn.conditionTest === 'in-progress') {
      if (!confirm('Condition check is in progress. Close without saving?')) {
        return;
      }
      
      // Reset status to pending
      setCompletedOrders(prev => 
        prev.map(item => 
          item.orderId === selectedReturn.orderId 
            ? { ...item, conditionTest: 'pending', goodQuantity: 0, damagedQuantity: 0 }
            : item
        )
      );
    }
    
    setShowCheckModal(false);
    setSelectedReturn(null);
  };

  const getConditionTestBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-200 text-gray-700">Pending</span>;
      case 'in-progress':
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-200 text-yellow-800">In Progress</span>;
      case 'completed':
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-200 text-green-800">Completed</span>;
      default:
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-200 text-gray-700">Unknown</span>;
    }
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
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-blue-50 text-gray-700"
                >
                  <span className="text-xl">📊</span>
                  <span>Inventory</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/partner/returns"
                  className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 text-blue-600 font-medium"
                >
                  <span className="text-xl">↩️</span>
                  <span>Check Returns</span>
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Check Returns</h2>
            <p className="text-gray-600 mt-1">Process completed orders returning to warehouse inventory</p>
          </div>

          {/* Returns Table */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Order ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Item ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Item Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Warehouse ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total Quantity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Returning Quantity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Good Quantity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Damaged Quantity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Customer Phone
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Condition Test
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {completedOrders.length === 0 ? (
                    <tr>
                      <td colSpan={11} className="px-6 py-8 text-center text-gray-500">
                        No completed orders pending return inspection.
                      </td>
                    </tr>
                  ) : (
                    completedOrders.map((returnItem) => (
                      <tr key={returnItem.orderId} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
                          {returnItem.orderId}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {returnItem.itemId}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {returnItem.itemTitle}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {returnItem.warehouseId}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {returnItem.totalQuantity}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-orange-600">
                          {returnItem.returningQuantity}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">
                          {returnItem.conditionTest === 'completed' ? returnItem.goodQuantity : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-red-600">
                          {returnItem.conditionTest === 'completed' ? returnItem.damagedQuantity : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {returnItem.customerPhone}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {getConditionTestBadge(returnItem.conditionTest)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {returnItem.conditionTest === 'pending' || returnItem.conditionTest === 'in-progress' ? (
                            <button
                              onClick={() => handleStartConditionCheck(returnItem)}
                              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition font-medium"
                            >
                              Check Condition
                            </button>
                          ) : (
                            <button
                              onClick={() => handleReturnToWarehouse(returnItem)}
                              disabled={processing}
                              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition font-medium disabled:opacity-50"
                            >
                              Return
                            </button>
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

      {/* Condition Check Modal */}
      {showCheckModal && selectedReturn && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900">Condition Check - Order {selectedReturn.orderId}</h3>
                <button
                  onClick={handleCloseModal}
                  disabled={processing}
                  className="text-gray-400 hover:text-gray-600 text-2xl font-bold disabled:opacity-50"
                >
                  ×
                </button>
              </div>

              {/* Order Summary */}
              <div className="bg-blue-50 p-4 rounded-lg mb-6 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Order ID</p>
                  <p className="font-semibold text-gray-900">{selectedReturn.orderId}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Item</p>
                  <p className="font-semibold text-gray-900">{selectedReturn.itemTitle} ({selectedReturn.itemId})</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Warehouse</p>
                  <p className="font-semibold text-gray-900">{selectedReturn.warehouseId}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Customer</p>
                  <p className="font-semibold text-gray-900">{selectedReturn.customerPhone}</p>
                  <p className="text-xs text-gray-600">{selectedReturn.customerEmail}</p>
                </div>
              </div>

              {/* Condition Checks */}
              <div className="space-y-4 mb-6">
                <h4 className="text-lg font-semibold text-gray-900">Check Each Item ({selectedReturn.totalQuantity} items)</h4>
                
                {selectedReturn.conditionChecks.map((check) => (
                  <div key={check.itemNumber} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h5 className="font-semibold text-gray-900">Item #{check.itemNumber}</h5>
                      <div className="flex gap-2">
                        <button
                          onClick={() => updateConditionCheck(check.itemNumber, 'good', check.notes)}
                          disabled={processing}
                          className={`px-4 py-2 rounded font-medium transition ${
                            check.status === 'good'
                              ? 'bg-green-600 text-white'
                              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                          } disabled:opacity-50`}
                        >
                          ✓ Good Condition
                        </button>
                        <button
                          onClick={() => updateConditionCheck(check.itemNumber, 'damaged', check.notes)}
                          disabled={processing}
                          className={`px-4 py-2 rounded font-medium transition ${
                            check.status === 'damaged'
                              ? 'bg-red-600 text-white'
                              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                          } disabled:opacity-50`}
                        >
                          ✗ Damaged
                        </button>
                      </div>
                    </div>
                    
                    <textarea
                      value={check.notes}
                      onChange={(e) => updateConditionCheck(check.itemNumber, check.status as 'good' | 'damaged', e.target.value)}
                      disabled={processing}
                      placeholder="Add notes about item condition..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm disabled:opacity-50"
                      rows={2}
                    />
                  </div>
                ))}
              </div>

              {/* Summary */}
              <div className="bg-gray-50 p-4 rounded-lg mb-6">
                <h4 className="font-semibold text-gray-900 mb-3">Check Summary</h4>
                
                {/* Checked By Field */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Checked by:
                  </label>
                  <input
                    type="text"
                    value={selectedReturn.checkedBy}
                    onChange={(e) => setSelectedReturn({
                      ...selectedReturn,
                      checkedBy: e.target.value
                    })}
                    disabled={processing}
                    placeholder="Enter name of person checking (e.g., Warehouse Manager, Agent)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm disabled:opacity-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Total Items</p>
                    <p className="text-2xl font-bold text-gray-900">{selectedReturn.totalQuantity}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Good Condition</p>
                    <p className="text-2xl font-bold text-green-600">
                      {selectedReturn.conditionChecks.filter(c => c.status === 'good').length}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Damaged</p>
                    <p className="text-2xl font-bold text-red-600">
                      {selectedReturn.conditionChecks.filter(c => c.status === 'damaged').length}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={handleSaveConditionCheck}
                  disabled={
                    processing || 
                    selectedReturn.conditionChecks.some(c => c.status === 'pending') ||
                    !selectedReturn.checkedBy.trim()
                  }
                  className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {processing ? 'Confirming...' : 'Confirm Check'}
                </button>
                <button
                  onClick={handleCloseModal}
                  disabled={processing}
                  className="px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition font-semibold disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
