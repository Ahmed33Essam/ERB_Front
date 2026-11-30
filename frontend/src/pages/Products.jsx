import { useState } from 'react';
import { Plus, Download, Package, AlertTriangle } from 'lucide-react';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';

const products = [
  { id: 1, name: 'Samsung Galaxy A54', sku: 'SAM-A54', category: 'Phones', stock: 45, cost: 'USD 220.00', price: 'USD 300.00', status: 'Active' },
  { id: 2, name: 'iPhone 15 Pro Max', sku: 'APL-15PM', category: 'Phones', stock: 12, cost: 'USD 850.00', price: 'USD 1,000.00', status: 'Active' },
  { id: 3, name: 'Laptop HP ProBook 450', sku: 'HP-PB450', category: 'Laptops', stock: 8, cost: 'USD 600.00', price: 'USD 800.00', status: 'Active' },
  { id: 4, name: 'AirPods Pro 2nd Gen', sku: 'APL-APP2', category: 'Accessories', stock: 120, cost: 'USD 150.00', price: 'USD 200.00', status: 'Active' },
  { id: 5, name: 'iPad Air M2', sku: 'APL-IPAD', category: 'Tablets', stock: 3, cost: 'USD 450.00', price: 'USD 600.00', status: 'Active' },
  { id: 6, name: 'Samsung Galaxy Tab S9', sku: 'SAM-TS9', category: 'Tablets', stock: 0, cost: 'USD 380.00', price: 'USD 500.00', status: 'Inactive' },
  { id: 7, name: 'JBL Charge 5 Speaker', sku: 'JBL-CH5', category: 'Audio', stock: 67, cost: 'USD 95.00', price: 'USD 150.00', status: 'Active' },
  { id: 8, name: 'MacBook Air M3', sku: 'APL-MBA3', category: 'Laptops', stock: 5, cost: 'USD 900.00', price: 'USD 1,100.00', status: 'Active' },
  { id: 9, name: 'USB-C Hub 7-in-1', sku: 'ACC-HUB7', category: 'Accessories', stock: 200, cost: 'USD 15.00', price: 'USD 35.00', status: 'Active' },
  { id: 10, name: 'Canon EOS R50 Camera', sku: 'CAN-R50', category: 'Cameras', stock: 2, cost: 'USD 550.00', price: 'USD 750.00', status: 'Active' },
  { id: 11, name: 'Dell Monitor 27"', sku: 'DEL-M27', category: 'Monitors', stock: 15, cost: 'USD 220.00', price: 'USD 320.00', status: 'Active' },
  { id: 12, name: 'Logitech MX Master 3S', sku: 'LOG-MX3S', category: 'Accessories', stock: 34, cost: 'USD 70.00', price: 'USD 100.00', status: 'Active' },
];

const columns = [
  { header: 'Product', accessor: 'name' },
  { header: 'SKU', accessor: 'sku' },
  { header: 'Category', accessor: 'category' },
  {
    header: 'Stock',
    accessor: 'stock',
    align: 'right',
    render: (row) => (
      <span className={`flex items-center justify-end gap-1 tabular-nums ${row.stock <= 5 ? 'text-red-600 font-medium' : row.stock <= 20 ? 'text-amber-600' : 'text-gray-900'}`}>
        {row.stock <= 5 && <AlertTriangle className="w-3.5 h-3.5" />}
        {row.stock}
      </span>
    ),
  },
  { header: 'Cost', accessor: 'cost', align: 'right' },
  { header: 'Price', accessor: 'price', align: 'right' },
  {
    header: 'Status',
    accessor: 'status',
    render: (row) => <StatusBadge status={row.status} />,
  },
];

const categories = ['All', 'Phones', 'Laptops', 'Tablets', 'Accessories', 'Audio', 'Cameras', 'Monitors'];

export default function Products() {
  const [activeTab, setActiveTab] = useState('products');
  const [category, setCategory] = useState('All');

  const filtered = category === 'All' ? products : products.filter(p => p.category === category);

  const lowStock = products.filter(p => p.stock <= 5).length;
  const outOfStock = products.filter(p => p.stock === 0).length;
  const totalValue = 'USD 284,500.00';

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products & Inventory</h1>
          <p className="text-sm text-gray-500 mt-0.5">{products.length} products &middot; {lowStock} low stock &middot; {outOfStock} out of stock</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Download className="w-4 h-4" />
            Export
          </button>
          <button className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        {[
          { label: 'Total Products', value: products.length, color: 'text-blue-600 bg-blue-50' },
          { label: 'Total Stock Value', value: totalValue, color: 'text-teal-600 bg-teal-50' },
          { label: 'Low Stock', value: lowStock, color: 'text-amber-600 bg-amber-50' },
          { label: 'Out of Stock', value: outOfStock, color: 'text-red-600 bg-red-50' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
            <div className="text-sm text-gray-500 mb-1">{s.label}</div>
            <div className={`text-xl font-bold ${s.color.split(' ')[0]}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5 w-fit opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        {['products', 'stock'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 text-sm font-medium rounded-md capitalize transition-all duration-200 ${
              activeTab === tab ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab === 'products' ? 'Products List' : 'Stock Summary'}
          </button>
        ))}
      </div>

      {/* Category filter */}
      <div className="flex gap-2 flex-wrap opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-3 py-1 text-sm rounded-full transition-all duration-200 ${
              category === cat
                ? 'bg-navy-900 text-white'
                : 'text-gray-600 bg-white border border-gray-200 hover:border-gray-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="opacity-0 animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <DataTable
          columns={columns}
          data={filtered}
          searchPlaceholder="Search products..."
        />
      </div>
    </div>
  );
}
