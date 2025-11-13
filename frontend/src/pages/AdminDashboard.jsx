import React, { useState, useEffect } from 'react';
import {
  FaChartBar, FaShoppingCart, FaBox, FaUsers, FaInfoCircle,
  FaTags, FaRuler, FaUtensils, FaFlask, FaBook, FaTable,
  FaUserFriends, FaTruck, FaUserTie, FaFileAlt, FaBars, FaTimes,
  FaDollarSign, FaChartLine, FaCalendarAlt, FaPlus, FaEdit, FaTrash,
  FaExclamationTriangle, FaArrowUp, FaArrowDown
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';

const AdminDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeModule, setActiveModule] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  // Data states
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [stockSummary, setStockSummary] = useState(null);
  const [inventoryReport, setInventoryReport] = useState(null);

  const API_URL = 'http://localhost:5000/api';

  useEffect(() => {
    if (user?.role !== 'admin') {
      toast.error('Access denied. Admin privileges required.');
      return;
    }
    fetchDashboardData();
  }, [user, activeModule]);

  const getToken = () => localStorage.getItem('token');

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const token = getToken();
      const headers = { 'Authorization': `Bearer ${token}` };

      // Skip analytics/dashboard as it doesn't exist in inventory system

      // Fetch data based on active module
      switch (activeModule) {
        case 'dashboard':
          // Fetch low stock products
          const lowStockRes = await fetch(`${API_URL}/stock/low-stock`, { headers });
          const lowStockData = await lowStockRes.json();
          if (lowStockData.success) setLowStockProducts(lowStockData.data.products);

          // Fetch stock summary
          const summaryRes = await fetch(`${API_URL}/stock/summary`, { headers });
          const summaryData = await summaryRes.json();
          if (summaryData.success) setStockSummary(summaryData.data);

          // Fetch inventory report
          const inventoryRes = await fetch(`${API_URL}/reports/inventory-summary`, { headers });
          const inventoryData = await inventoryRes.json();
          if (inventoryData.success) setInventoryReport(inventoryData.data);
          break;
        case 'products':
          const productsRes = await fetch(`${API_URL}/products`, { headers });
          const productsData = await productsRes.json();
          if (productsData.success) setProducts(productsData.data.products);
          break;
        case 'suppliers':
          const suppliersRes = await fetch(`${API_URL}/suppliers`, { headers });
          const suppliersData = await suppliersRes.json();
          if (suppliersData.success) setSuppliers(suppliersData.data.suppliers);
          break;
        case 'categories':
          const categoriesRes = await fetch(`${API_URL}/categories`, { headers });
          const categoriesData = await categoriesRes.json();
          if (categoriesData.success) setCategories(categoriesData.data.categories);
          break;
        case 'reports':
          const reportRes = await fetch(`${API_URL}/reports/inventory-summary`, { headers });
          const reportData = await reportRes.json();
          if (reportData.success) setInventoryReport(reportData.data);
          break;
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const sidebarMenu = [
    { id: 'dashboard', label: 'Dashboard', icon: FaChartBar },
    { id: 'products', label: 'Products', icon: FaBox },
    { id: 'stock', label: 'Stock Updates', icon: FaShoppingCart },
    { id: 'suppliers', label: 'Suppliers', icon: FaTruck },
    { id: 'categories', label: 'Categories', icon: FaTags },
    { id: 'reports', label: 'Reports', icon: FaFileAlt }
  ];

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-red-600 text-xl">Access Denied</p>
      </div>
    );
  }

  const renderDashboard = () => {
    if (!stockSummary || !inventoryReport) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;

    return (
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Products</p>
                <p className="text-3xl font-bold text-blue-600">{stockSummary.summary.totalProducts || 0}</p>
              </div>
              <FaBox className="text-4xl text-blue-600 opacity-20" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Value</p>
                <p className="text-3xl font-bold text-green-600">${inventoryReport.summary.totalValue?.toFixed(2) || '0.00'}</p>
              </div>
              <FaDollarSign className="text-4xl text-green-600 opacity-20" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Low Stock Items</p>
                <p className="text-3xl font-bold text-orange-600">{stockSummary.summary.lowStockProducts || 0}</p>
              </div>
              <FaExclamationTriangle className="text-4xl text-orange-600 opacity-20" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Out of Stock</p>
                <p className="text-3xl font-bold text-red-600">{stockSummary.summary.outOfStockProducts || 0}</p>
              </div>
              <FaArrowDown className="text-4xl text-red-600 opacity-20" />
            </div>
          </div>
        </div>

        {/* Low Stock Alerts */}
        {lowStockProducts.length > 0 && (
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center">
              <FaExclamationTriangle className="text-orange-500 mr-2" />
              Low Stock Alerts
            </h3>
            <div className="space-y-3">
              {lowStockProducts.slice(0, 5).map(product => (
                <div key={product._id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200">
                  <div className="flex items-center">
                    <FaBox className="text-orange-500 mr-3" />
                    <div>
                      <p className="font-semibold">{product.name}</p>
                      <p className="text-sm text-gray-600">
                        Current: {product.quantity} {product.unit?.name} |
                        Min: {product.minQuantity} {product.unit?.name}
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm">
                    Low Stock
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-xl font-bold mb-4">Stock Levels by Category</h3>
            <div className="space-y-3">
              {inventoryReport.categoryStats?.slice(0, 5).map((category, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-gray-700">{category._id}</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${Math.min((category.totalValue / Math.max(...inventoryReport.categoryStats.map(c => c.totalValue))) * 100, 100)}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-semibold">${category.totalValue.toFixed(2)}</span>
                  </div>
                </div>
              )) || <p className="text-gray-500">No category data available</p>}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-xl font-bold mb-4">Stock Movement Summary</h3>
            <div className="space-y-4">
              {stockSummary.recentMovements?.map((movement, index) => (
                <div key={index} className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${movement._id === 'in' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className="capitalize">{movement._id}</span>
                  </div>
                  <span className="font-semibold">{movement.totalQuantity}</span>
                </div>
              )) || <p className="text-gray-500">No movement data available</p>}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderProducts = () => {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Products ({products.length})</h2>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center">
            <FaPlus className="mr-2" /> Add Product
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {products.map(product => (
                <tr key={product._id}>
                  <td className="px-6 py-4 whitespace-nowrap">{product.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{product.category?.name || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{product.quantity} {product.unit?.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">${product.price?.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button className="text-blue-600 hover:text-blue-700 mr-2"><FaEdit /></button>
                    <button className="text-red-600 hover:text-red-700"><FaTrash /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderSuppliers = () => {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Suppliers ({suppliers.length})</h2>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center">
            <FaPlus className="mr-2" /> Add Supplier
          </button>
        </div>
        <div className="space-y-4">
          {suppliers.map(supplier => (
            <div key={supplier._id} className="border rounded-lg p-4">
              <h3 className="font-semibold">{supplier.name}</h3>
              <p className="text-gray-600">Phone: {supplier.contact?.phone}</p>
              <p className="text-gray-600">Email: {supplier.contact?.email || 'N/A'}</p>
              <div className="mt-2 flex space-x-2">
                <button className="text-blue-600 hover:text-blue-700 px-3 py-1 border border-blue-600 rounded text-sm">
                  <FaEdit className="inline mr-1" /> Edit
                </button>
                <button className="text-red-600 hover:text-red-700 px-3 py-1 border border-red-600 rounded text-sm">
                  <FaTrash className="inline mr-1" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderCategories = () => {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Categories ({categories.length})</h2>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center">
            <FaPlus className="mr-2" /> Add Category
          </button>
        </div>
        <div className="space-y-4">
          {categories.map(category => (
            <div key={category._id} className="border rounded-lg p-4">
              <h3 className="font-semibold">{category.name}</h3>
              <p className="text-gray-600">{category.description}</p>
              <div className="mt-2 flex space-x-2">
                <button className="text-blue-600 hover:text-blue-700 px-3 py-1 border border-blue-600 rounded text-sm">
                  <FaEdit className="inline mr-1" /> Edit
                </button>
                <button className="text-red-600 hover:text-red-700 px-3 py-1 border border-red-600 rounded text-sm">
                  <FaTrash className="inline mr-1" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderReports = () => {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-4">Inventory Reports</h2>
          {inventoryReport && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-gray-600 text-sm">Total Products</p>
                  <p className="text-2xl font-bold">{inventoryReport.summary.totalProducts}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Total Value</p>
                  <p className="text-2xl font-bold">${inventoryReport.summary.totalValue?.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Low Stock Items</p>
                  <p className="text-2xl font-bold">{inventoryReport.summary.lowStockProducts}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Out of Stock</p>
                  <p className="text-2xl font-bold">{inventoryReport.summary.outOfStockProducts}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderModule = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      );
    }

    switch (activeModule) {
      case 'dashboard':
        return renderDashboard();
      case 'products':
        return renderProducts();
      case 'suppliers':
        return renderSuppliers();
      case 'categories':
        return renderCategories();
      case 'reports':
        return renderReports();
      case 'stock':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold mb-4">Stock Updates</h2>
            <p className="text-gray-600">Stock management functionality will be displayed here.</p>
          </div>
        );
      case 'sales':
      case 'orders':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Orders ({orders.length})</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order #</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {orders.slice(0, 20).map(order => (
                    <tr key={order._id}>
                      <td className="px-6 py-4 whitespace-nowrap">{order.orderNumber}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{order.customer?.name || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap">${order.total?.toFixed(2)}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                          order.status === 'preparing' ? 'bg-orange-100 text-orange-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'purchases':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Purchases ({purchases.length})</h2>
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center">
                <FaPlus className="mr-2" /> Add Purchase
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Purchase #</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Supplier</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Cost</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {purchases.map(purchase => (
                    <tr key={purchase._id}>
                      <td className="px-6 py-4 whitespace-nowrap">{purchase.purchaseNumber}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{purchase.supplier?.name || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap">${purchase.totalCost?.toFixed(2)}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {new Date(purchase.purchaseDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          purchase.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {purchase.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'users':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold mb-4">Users</h2>
            <div className="space-y-4">
              {customers.map(customer => (
                <div key={customer._id || customer.id} className="border-b pb-4 flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold">{customer.name}</h3>
                    <p className="text-gray-600">{customer.email}</p>
                    <p className="text-gray-600">Role: {customer.role}</p>
                  </div>
                  <button className="text-blue-600 hover:text-blue-700 px-3 py-1 border border-blue-600 rounded">
                    Manage
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      case 'restaurant-info':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold mb-4">Restaurant Information</h2>
            {restaurantInfo && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <input type="text" defaultValue={restaurantInfo.name} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Phone</label>
                  <input type="text" defaultValue={restaurantInfo.contact?.phone} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <input type="email" defaultValue={restaurantInfo.contact?.email} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Address</label>
                  <textarea defaultValue={`${restaurantInfo.address?.street}, ${restaurantInfo.address?.city}`} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm" rows="3" />
                </div>
                <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
                  Save Changes
                </button>
              </div>
            )}
          </div>
        );
      case 'menu':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Menu Items ({menuItems.length})</h2>
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center">
                <FaPlus className="mr-2" /> Add Item
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {menuItems.map(menuItem => (
                <div key={menuItem._id} className="border rounded-lg p-4">
                  {menuItem.image && (
                    <img src={`http://localhost:5000${menuItem.image}`} alt={menuItem.name} className="w-full h-32 object-cover rounded mb-2" />
                  )}
                  <h3 className="font-semibold">{menuItem.name}</h3>
                  <p className="text-gray-600 text-sm">{menuItem.description}</p>
                  <p className="text-blue-600 font-bold">${menuItem.price}</p>
                  <div className="mt-2 flex space-x-2">
                    <button className="text-blue-600 hover:text-blue-700 px-3 py-1 border border-blue-600 rounded text-sm">
                      <FaEdit className="inline mr-1" /> Edit
                    </button>
                    <button className="text-red-600 hover:text-red-700 px-3 py-1 border border-red-600 rounded text-sm">
                      <FaTrash className="inline mr-1" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'products':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Products ({products.length})</h2>
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center">
                <FaPlus className="mr-2" /> Add Product
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {products.map(product => (
                    <tr key={product._id}>
                      <td className="px-6 py-4 whitespace-nowrap">{product.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{product.category}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{product.quantity} {product.unit?.abbreviation}</td>
                      <td className="px-6 py-4 whitespace-nowrap">${product.price?.toFixed(2)}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button className="text-blue-600 hover:text-blue-700 mr-2"><FaEdit /></button>
                        <button className="text-red-600 hover:text-red-700"><FaTrash /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'materials':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Materials ({materials.length})</h2>
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center">
                <FaPlus className="mr-2" /> Add Material
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cost</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {materials.map(material => (
                    <tr key={material._id}>
                      <td className="px-6 py-4 whitespace-nowrap">{material.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{material.quantity} {material.unit?.abbreviation}</td>
                      <td className="px-6 py-4 whitespace-nowrap">${material.cost?.toFixed(2)}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button className="text-blue-600 hover:text-blue-700 mr-2"><FaEdit /></button>
                        <button className="text-red-600 hover:text-red-700"><FaTrash /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'units':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Units ({units.length})</h2>
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center">
                <FaPlus className="mr-2" /> Add Unit
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Abbreviation</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {units.map(unit => (
                    <tr key={unit._id}>
                      <td className="px-6 py-4 whitespace-nowrap">{unit.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{unit.abbreviation}</td>
                      <td className="px-6 py-4 whitespace-nowrap capitalize">{unit.type}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button className="text-blue-600 hover:text-blue-700 mr-2"><FaEdit /></button>
                        <button className="text-red-600 hover:text-red-700"><FaTrash /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'recipes':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Recipes ({recipes.length})</h2>
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center">
                <FaPlus className="mr-2" /> Add Recipe
              </button>
            </div>
            <div className="space-y-4">
              {recipes.map(recipe => (
                <div key={recipe._id} className="border rounded-lg p-4">
                  <h3 className="font-semibold text-lg">{recipe.dishName}</h3>
                  <p className="text-gray-600">Cost: ${recipe.cost?.toFixed(2)}</p>
                  <p className="text-gray-600">Serving Size: {recipe.servingSize}</p>
                  <div className="mt-2 flex space-x-2">
                    <button className="text-blue-600 hover:text-blue-700 px-3 py-1 border border-blue-600 rounded text-sm">
                      <FaEdit className="inline mr-1" /> Edit
                    </button>
                    <button className="text-red-600 hover:text-red-700 px-3 py-1 border border-red-600 rounded text-sm">
                      <FaTrash className="inline mr-1" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'tables':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Tables ({tables.length})</h2>
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center">
                <FaPlus className="mr-2" /> Add Table
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {tables.map(table => (
                <div key={table._id} className={`border rounded-lg p-4 ${
                  table.status === 'occupied' ? 'bg-red-50' :
                  table.status === 'reserved' ? 'bg-yellow-50' :
                  'bg-green-50'
                }`}>
                  <h3 className="font-semibold">Table {table.number}</h3>
                  <p className="text-gray-600">Capacity: {table.capacity}</p>
                  <p className="text-gray-600">Status: <span className="capitalize">{table.status}</span></p>
                  {table.assignedWaiter && (
                    <p className="text-gray-600">Waiter: {table.assignedWaiter.name}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      case 'suppliers':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Suppliers ({suppliers.length})</h2>
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center">
                <FaPlus className="mr-2" /> Add Supplier
              </button>
            </div>
            <div className="space-y-4">
              {suppliers.map(supplier => (
                <div key={supplier._id} className="border rounded-lg p-4">
                  <h3 className="font-semibold">{supplier.name}</h3>
                  <p className="text-gray-600">Phone: {supplier.contact?.phone}</p>
                  <p className="text-gray-600">Email: {supplier.contact?.email || 'N/A'}</p>
                  <div className="mt-2 flex space-x-2">
                    <button className="text-blue-600 hover:text-blue-700 px-3 py-1 border border-blue-600 rounded text-sm">
                      <FaEdit className="inline mr-1" /> Edit
                    </button>
                    <button className="text-red-600 hover:text-red-700 px-3 py-1 border border-red-600 rounded text-sm">
                      <FaTrash className="inline mr-1" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'waiters':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold mb-4">Waiters ({waiters.length})</h2>
            <div className="space-y-4">
              {waiters.map(waiter => (
                <div key={waiter._id || waiter.id} className="border rounded-lg p-4">
                  <h3 className="font-semibold">{waiter.name}</h3>
                  <p className="text-gray-600">{waiter.email}</p>
                  <p className="text-gray-600">Department: {waiter.profile?.department || 'N/A'}</p>
                </div>
              ))}
            </div>
          </div>
        );
      case 'reports':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-2xl font-bold mb-4">Sales Reports</h2>
              {salesReport && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-gray-600 text-sm">Total Sales</p>
                      <p className="text-2xl font-bold">${salesReport.totalSales?.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Total Orders</p>
                      <p className="text-2xl font-bold">{salesReport.totalOrders}</p>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Avg Order Value</p>
                      <p className="text-2xl font-bold">${salesReport.averageOrderValue?.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Total Customers</p>
                      <p className="text-2xl font-bold">{salesReport.totalCustomers}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      default:
        return <div>Module not implemented yet</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar - Always visible on desktop, toggleable on mobile */}
      <div className={`bg-gray-800 text-white transition-all duration-300 ${
        sidebarOpen ? 'w-64' : 'w-0'
      } lg:w-64 ${!sidebarOpen ? 'hidden' : ''} lg:block overflow-hidden`}>
        <div className="p-4 flex items-center justify-between">
          <h2 className="text-xl font-bold whitespace-nowrap">IMS Pro</h2>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden text-white hover:text-gray-300"
          >
            <FaTimes />
          </button>
        </div>
        <nav className="mt-8">
          {sidebarMenu.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveModule(item.id)}
                className={`w-full flex items-center px-4 py-3 text-left hover:bg-gray-700 transition ${
                  activeModule === item.id ? 'bg-gray-700 border-l-4 border-blue-500' : ''
                }`}
              >
                <Icon className="mr-3" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden">
            <FaBars className="text-2xl" />
          </button>
          <h1 className="text-2xl font-bold text-gray-800 capitalize">{activeModule.replace('-', ' ')}</h1>
          <div className="flex items-center space-x-4">
            <span className="text-gray-600">Welcome, {user?.name}</span>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          {renderModule()}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
