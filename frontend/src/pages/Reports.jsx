import React, { useState, useEffect } from 'react';
import { FaChartBar, FaChartPie, FaChartLine, FaDownload, FaArrowUp, FaArrowDown, FaExchangeAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';

const Reports = () => {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('inventory-summary');
  const { user } = useAuth();

  const API_URL = 'http://localhost:5000/api';

  useEffect(() => {
    fetchReportData();
  }, [activeTab]);

  const getToken = () => localStorage.getItem('token');

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const token = getToken();
      const headers = { 'Authorization': `Bearer ${token}` };

      let endpoint = '';
      switch (activeTab) {
        case 'inventory-summary':
          endpoint = 'reports/inventory-summary';
          break;
        case 'stock-movement':
          endpoint = 'reports/stock-movement';
          break;
        case 'low-stock':
          endpoint = 'stock/low-stock';
          break;
        case 'supplier-performance':
          endpoint = 'reports/supplier-performance';
          break;
        case 'category-performance':
          endpoint = 'reports/category-performance';
          break;
        default:
          endpoint = 'reports/inventory-summary';
      }

      const response = await fetch(`${API_URL}/${endpoint}`, { headers });
      const data = await response.json();

      if (data.success) {
        setReportData(data.data);
      } else {
        toast.error('Failed to load report data');
      }
    } catch (error) {
      console.error('Error fetching report data:', error);
      toast.error('Failed to load report data');
    } finally {
      setLoading(false);
    }
  };

  const exportReport = () => {
    // Simple CSV export functionality
    if (!reportData) return;

    let csvContent = '';
    let filename = '';

    switch (activeTab) {
      case 'inventory-summary':
        csvContent = 'Category,Product Count,Total Value\n';
        reportData.categoryStats?.forEach(item => {
          csvContent += `${item._id},${item.count},${item.totalValue}\n`;
        });
        filename = 'inventory-summary.csv';
        break;
      case 'low-stock':
        csvContent = 'Product,Category,Current Stock,Min Quantity,Supplier\n';
        reportData.products?.forEach(product => {
          csvContent += `${product.name},${product.category?.name || 'N/A'},${product.quantity},${product.minQuantity},${product.supplier?.name || 'N/A'}\n`;
        });
        filename = 'low-stock-report.csv';
        break;
      case 'supplier-performance':
        csvContent = 'Supplier,Products Count,Total Value,Low Stock Products\n';
        reportData.suppliers?.forEach(supplier => {
          csvContent += `${supplier.supplier},${supplier.productsCount},${supplier.totalValue},${supplier.lowStockProducts}\n`;
        });
        filename = 'supplier-performance.csv';
        break;
      case 'stock-movement':
        csvContent = 'Product,Type,Quantity,Previous Quantity,New Quantity,Reason,Performed By,Date\n';
        reportData.movements?.forEach(movement => {
          csvContent += `${movement.productName},${movement.type},${movement.quantity},${movement.previousQuantity},${movement.newQuantity},${movement.reason},${movement.performedBy},${new Date(movement.createdAt).toISOString()}\n`;
        });
        filename = 'stock-movement.csv';
        break;
      case 'category-performance':
        csvContent = 'Category,Products Count,Total Value,Low Stock Products\n';
        reportData.categories?.forEach(category => {
          csvContent += `${category.category},${category.productsCount},${category.totalValue},${category.lowStockProducts}\n`;
        });
        filename = 'category-performance.csv';
        break;
      default:
        return;
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const renderInventorySummary = () => {
    if (!reportData) return null;

    const { summary, categoryStats } = reportData;
    const maxCategoryValue = Math.max(1, ...(categoryStats || []).map((category) => category.totalValue || 0));

    return (
      <div className="space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Products</p>
                <p className="text-3xl font-bold text-blue-600">{summary.totalProducts}</p>
              </div>
              <FaChartBar className="text-4xl text-blue-600 opacity-20" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Value</p>
                <p className="text-3xl font-bold text-green-600">${summary.totalValue?.toFixed(2)}</p>
              </div>
              <FaChartLine className="text-4xl text-green-600 opacity-20" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Low Stock Items</p>
                <p className="text-3xl font-bold text-orange-600">{summary.lowStockProducts}</p>
              </div>
              <FaChartPie className="text-4xl text-orange-600 opacity-20" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Out of Stock</p>
                <p className="text-3xl font-bold text-red-600">{summary.outOfStockProducts}</p>
              </div>
              <FaChartBar className="text-4xl text-red-600 opacity-20" />
            </div>
          </div>
        </div>

        {/* Category Performance Chart */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl font-bold mb-4">Inventory Value by Category</h3>
          <div className="space-y-3">
            {categoryStats?.slice(0, 10).map((category, index) => (
              <div key={index} className="flex justify-between items-center">
                <span className="text-gray-700">{category._id}</span>
                <div className="flex items-center space-x-2">
                  <div className="w-48 bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-blue-600 h-3 rounded-full"
                      style={{ width: `${Math.min((category.totalValue / maxCategoryValue) * 100, 100)}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-semibold min-w-[80px] text-right">${category.totalValue.toFixed(2)}</span>
                </div>
              </div>
            )) || <p className="text-gray-500">No category data available</p>}
          </div>
        </div>
      </div>
    );
  };

  const renderLowStockReport = () => {
    if (!reportData?.products) return null;

    return (
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-6 border-b">
          <h3 className="text-xl font-bold">Low Stock Products ({reportData.count})</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Current Stock</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Min Quantity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Supplier</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {reportData.products.map(product => (
                <tr key={product._id}>
                  <td className="px-6 py-4 whitespace-nowrap font-medium">{product.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{product.category?.name || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      product.quantity === 0 ? 'bg-red-100 text-red-800' :
                      product.quantity <= product.minQuantity ? 'bg-orange-100 text-orange-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {product.quantity}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">{product.minQuantity}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{product.supplier?.name || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      product.quantity === 0 ? 'bg-red-100 text-red-800' : 'bg-orange-100 text-orange-800'
                    }`}>
                      {product.quantity === 0 ? 'Out of Stock' : 'Low Stock'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderSupplierPerformance = () => {
    if (!reportData?.suppliers) return null;

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl font-bold mb-4">Supplier Performance</h3>
          <div className="space-y-3">
            {reportData.suppliers?.slice(0, 10).map((supplier, index) => (
              <div key={index} className="flex justify-between items-center">
                <span className="text-gray-700">{supplier.supplier}</span>
                <div className="flex items-center space-x-2">
                  <div className="w-48 bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-green-600 h-3 rounded-full"
                      style={{ width: `${Math.min((supplier.totalValue / Math.max(...reportData.suppliers.map(s => s.totalValue))) * 100, 100)}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-semibold min-w-[80px] text-right">${supplier.totalValue.toFixed(2)}</span>
                </div>
              </div>
            )) || <p className="text-gray-500">No supplier data available</p>}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Supplier</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Products</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Value</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Low Stock Items</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {reportData.suppliers.map(supplier => (
                  <tr key={supplier.supplier}>
                    <td className="px-6 py-4 whitespace-nowrap font-medium">{supplier.supplier}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{supplier.productsCount}</td>
                    <td className="px-6 py-4 whitespace-nowrap">${supplier.totalValue?.toFixed(2)}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        supplier.lowStockProducts > 0 ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'
                      }`}>
                        {supplier.lowStockProducts}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">{supplier.contact?.phone || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderStockMovementReport = () => {
    if (!reportData) return null;

    const summary = reportData.summary || [];
    const summaryMap = summary.reduce((acc, item) => {
      acc[item._id] = item;
      return acc;
    }, {});

    const movements = reportData.movements || [];

    const typeMeta = {
      in: {
        label: 'Stock In',
        icon: <FaArrowUp className="text-green-500" />,
        badgeClass: 'bg-green-100 text-green-800'
      },
      out: {
        label: 'Stock Out',
        icon: <FaArrowDown className="text-red-500" />,
        badgeClass: 'bg-red-100 text-red-800'
      },
      adjustment: {
        label: 'Adjustments',
        icon: <FaExchangeAlt className="text-blue-500" />,
        badgeClass: 'bg-blue-100 text-blue-800'
      }
    };

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Object.entries(typeMeta).map(([type, meta]) => {
            const data = summaryMap[type] || { totalQuantity: 0, count: 0 };
            return (
              <div key={type} className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">{meta.label}</p>
                    <p className="text-3xl font-bold text-gray-800">{data.count}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Total Qty: <span className="font-semibold">{data.totalQuantity}</span>
                    </p>
                  </div>
                  <div className="text-3xl opacity-20">
                    {meta.icon}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-6 border-b">
            <h3 className="text-xl font-bold">Recent Stock Movements</h3>
            <p className="text-sm text-gray-500 mt-1">
              Showing the latest {movements.length} updates across inventory.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Before/After</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reason</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Performed By</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {movements.map((movement) => (
                  <tr key={movement._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                      {movement.productName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        {typeMeta[movement.type]?.icon}
                        <span className={`px-2 py-1 rounded-full text-xs ${typeMeta[movement.type]?.badgeClass}`}>
                          {movement.type.charAt(0).toUpperCase() + movement.type.slice(1)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="font-semibold">{movement.quantity}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      <span>{movement.previousQuantity}</span>
                      <span className="mx-2 text-gray-400">→</span>
                      <span className="font-semibold text-gray-800">{movement.newQuantity}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap capitalize">{movement.reason}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{movement.performedBy}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(movement.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderCategoryPerformanceReport = () => {
    if (!reportData?.categories) return null;

    const categoriesData = reportData.categories;
    const totalInventoryValue = categoriesData.reduce((sum, category) => sum + (category.totalValue || 0), 0);
    const totalLowStock = categoriesData.reduce((sum, category) => sum + (category.lowStockProducts || 0), 0);

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm">Active Categories</p>
            <p className="text-3xl font-bold text-blue-600">{categoriesData.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm">Total Inventory Value</p>
            <p className="text-3xl font-bold text-green-600">${totalInventoryValue.toFixed(2)}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm">Low Stock Items</p>
            <p className="text-3xl font-bold text-orange-600">{totalLowStock}</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl font-bold mb-4">Category Performance</h3>
          <div className="space-y-4">
            {categoriesData.map((category) => (
              <div key={category.category} className="border border-gray-100 rounded-lg p-4">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                  <div>
                    <h4 className="text-lg font-semibold text-gray-800">{category.category}</h4>
                    {category.description && (
                      <p className="text-sm text-gray-500 mt-1">{category.description}</p>
                    )}
                  </div>
                  <div className="mt-3 md:mt-0 flex space-x-4">
                    <div>
                      <p className="text-xs text-gray-500 uppercase">Products</p>
                      <p className="text-lg font-semibold text-gray-800">{category.productsCount}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase">Inventory Value</p>
                      <p className="text-lg font-semibold text-green-600">${category.totalValue.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase">Low Stock</p>
                      <p className={`text-lg font-semibold ${category.lowStockProducts > 0 ? 'text-orange-600' : 'text-green-600'}`}>
                        {category.lowStockProducts}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-red-600 text-xl">Access Denied</p>
      </div>
    );
  }

  const tabs = [
    { id: 'inventory-summary', label: 'Inventory Summary', icon: FaChartBar },
    { id: 'low-stock', label: 'Low Stock Report', icon: FaChartPie },
    { id: 'supplier-performance', label: 'Supplier Performance', icon: FaChartLine },
    { id: 'stock-movement', label: 'Stock Movement', icon: FaChartBar },
    { id: 'category-performance', label: 'Category Performance', icon: FaChartPie }
  ];

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Reports</h1>
        <button
          onClick={exportReport}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center"
        >
          <FaDownload className="mr-2" /> Export Report
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center px-6 py-4 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="mr-2" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Report Content */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <div>
          {activeTab === 'inventory-summary' && renderInventorySummary()}
          {activeTab === 'low-stock' && renderLowStockReport()}
          {activeTab === 'supplier-performance' && renderSupplierPerformance()}
          {activeTab === 'stock-movement' && renderStockMovementReport()}
          {activeTab === 'category-performance' && renderCategoryPerformanceReport()}
        </div>
      )}
    </div>
  );
};

export default Reports;
