import React, { useState, useEffect, useCallback } from 'react';
import { FaPlus, FaArrowUp, FaArrowDown, FaExchangeAlt, FaSearch } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';

const StockUpdates = () => {
  const [products, setProducts] = useState([]);
  const [stockLogs, setStockLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('');
  const { user } = useAuth();
  const { socket } = useSocket();

  const API_URL = 'http://localhost:5000/api';

  const [formData, setFormData] = useState({
    productId: '',
    type: 'in',
    quantity: 0,
    reason: 'purchase',
    notes: ''
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      const [productsRes, logsRes] = await Promise.all([
        fetch(`${API_URL}/products?isActive=true`, { headers }),
        fetch(`${API_URL}/stock/logs`, { headers })
      ]);

      const [productsData, logsData] = await Promise.all([
        productsRes.json(),
        logsRes.json()
      ]);

      if (productsData.success) {
        setProducts(productsData.data.products || []);
      }

      if (logsData.success) {
        const sortedLogs = (logsData.data.stockLogs || []).sort((a, b) =>
          new Date(b.createdAt) - new Date(a.createdAt)
        );
        setStockLogs(sortedLogs);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!socket) return;

    const handleStockUpdated = ({ product }) => {
      if (!product?._id) return;
      setProducts(prev => {
        const exists = prev.some(item => item._id === product._id);
        if (exists) {
          return prev.map(item => item._id === product._id ? { ...item, ...product } : item);
        }
        return [product, ...prev];
      });
    };

    const handleStockLogCreated = ({ stockLog }) => {
      if (!stockLog?._id) return;
      setStockLogs(prev => {
        const exists = prev.some(item => item._id === stockLog._id);
        if (exists) {
          return prev.map(item => item._id === stockLog._id ? stockLog : item);
        }
        return [stockLog, ...prev].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      });
    };

    socket.on('stock:updated', handleStockUpdated);
    socket.on('stock:log-created', handleStockLogCreated);

    return () => {
      socket.off('stock:updated', handleStockUpdated);
      socket.off('stock:log-created', handleStockLogCreated);
    };
  }, [socket]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'quantity' ? parseFloat(value) || 0 : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/stock/update`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (data.success) {
        const updatedProduct = data.data?.product;
        const stockLog = data.data?.stockLog;

        toast.success('Stock updated successfully');
        setShowModal(false);
        resetForm();

        if (updatedProduct?._id) {
          setProducts(prev => {
            const exists = prev.some(item => item._id === updatedProduct._id);
            if (exists) {
              return prev.map(item => item._id === updatedProduct._id ? { ...item, ...updatedProduct } : item);
            }
            return [updatedProduct, ...prev];
          });
        }

        if (stockLog?._id) {
          setStockLogs(prev => {
            const exists = prev.some(item => item._id === stockLog._id);
            if (exists) {
              return prev.map(item => item._id === stockLog._id ? stockLog : item);
            }
            return [stockLog, ...prev].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          });
        } else {
          fetchData();
        }
      } else {
        toast.error(data.message || 'Stock update failed');
      }
    } catch (error) {
      console.error('Error updating stock:', error);
      toast.error('Failed to update stock');
    }
  };

  const resetForm = () => {
    setFormData({
      productId: '',
      type: 'in',
      quantity: 0,
      reason: 'purchase',
      notes: ''
    });
  };

  const filteredLogs = stockLogs.filter(log => {
    const productName = (log.productName || log.product?.name || '').toLowerCase();
    const matchesSearch = productName.includes(searchTerm.toLowerCase());
    const matchesType = !filterType || log.type === filterType;
    return matchesSearch && matchesType;
  });

  const getTypeIcon = (type) => {
    switch (type) {
      case 'in': return <FaArrowUp className="text-green-500" />;
      case 'out': return <FaArrowDown className="text-red-500" />;
      case 'adjustment': return <FaExchangeAlt className="text-blue-500" />;
      default: return <FaExchangeAlt className="text-gray-500" />;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'in': return 'bg-green-100 text-green-800';
      case 'out': return 'bg-red-100 text-red-800';
      case 'adjustment': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-red-600 text-xl">Access Denied</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Stock Updates</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
        >
          <FaPlus className="mr-2" /> Update Stock
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <FaSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search stock logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Types</option>
            <option value="in">Stock In</option>
            <option value="out">Stock Out</option>
            <option value="adjustment">Adjustment</option>
          </select>
          <button
            onClick={() => {
              setSearchTerm('');
              setFilterType('');
            }}
            className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 flex items-center justify-center"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Stock Logs Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Before/After</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reason</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredLogs.map(log => {
                  const productName = log.productName || log.product?.name || 'Unknown Product';
                  const performedBy = log.performedBy || log.performedByUser?.name || 'System';

                  return (
                    <tr key={log._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-gray-900">{productName}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {getTypeIcon(log.type)}
                          <span className={`ml-2 px-2 py-1 rounded-full text-xs ${getTypeColor(log.type)}`}>
                            {log.type.charAt(0).toUpperCase() + log.type.slice(1)}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`font-medium ${
                          log.type === 'in' ? 'text-green-600' :
                          log.type === 'out' ? 'text-red-600' : 'text-blue-600'
                        }`}>
                          {log.type === 'in' ? '+' : log.type === 'out' ? '-' : '±'}{log.quantity}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm">
                          <span className="text-gray-500">{log.previousQuantity}</span>
                          <span className="mx-1">→</span>
                          <span className="font-medium">{log.newQuantity}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs capitalize">
                          {log.reason}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {performedBy}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(log.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">Update Stock</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Product</label>
                <select
                  name="productId"
                  value={formData.productId}
                  onChange={handleInputChange}
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                >
                  <option value="">Select Product</option>
                  {products.map(product => (
                    <option key={product._id} value={product._id}>
                      {product.name} (Current: {product.quantity}) {product.isActive ? '' : '(Inactive)'}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Type</label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleInputChange}
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                >
                  <option value="in">Stock In</option>
                  <option value="out">Stock Out</option>
                  <option value="adjustment">Adjustment</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Quantity</label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Reason</label>
                <select
                  name="reason"
                  value={formData.reason}
                  onChange={handleInputChange}
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                >
                  <option value="purchase">Purchase</option>
                  <option value="sale">Sale</option>
                  <option value="adjustment">Adjustment</option>
                  <option value="return">Return</option>
                  <option value="damage">Damage</option>
                  <option value="expiry">Expiry</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Notes</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  rows="3"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="Optional notes..."
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Update Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StockUpdates;