import { useState } from 'react';
import { Plus, Download, Search, Package } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import { exportToCSV } from '../utils/exportCSV';
import { useAnimatedCounter } from '../utils/useAnimatedCounter';

function AnimStat({ value, prefix = '' }) {
  const { count, ref } = useAnimatedCounter(value);
  return <span ref={ref}>{prefix}{count.toLocaleString()}</span>;
}

const products = [
  { id: 1, name: '[Product name 1]', sku: 'SKU-0001', currency: 'USD', cashPrice: 100.00, creditPrice: 95.00, wholesalePrice: 90.00, inStock: 1000, unitCost: 70.00, stockValue: 70000.00 },
  { id: 2, name: '[Product name 2]', sku: 'SKU-0002', currency: 'Kz', cashPrice: 59000.00, creditPrice: 57000.00, wholesalePrice: 54000.00, inStock: 40, unitCost: 41000.00, stockValue: 1640000.00 },
  { id: 3, name: '[Product name 3]', sku: 'SKU-0003', currency: 'Kz', cashPrice: 65500.00, creditPrice: 63000.00, wholesalePrice: 60000.00, inStock: 5, unitCost: 45000.00, stockValue: 225000.00, lowStock: true },
  { id: 4, name: '[Product name 4]', sku: 'SKU-0004', currency: 'USD', cashPrice: 30.80, creditPrice: 29.00, wholesalePrice: 27.50, inStock: 1700, unitCost: 22.00, stockValue: 37400.00 },
  { id: 5, name: '[Product name 5]', sku: 'SKU-0005', currency: 'Kz', cashPrice: 43000.00, creditPrice: 41500.00, wholesalePrice: 40000.00, inStock: 0, unitCost: 30000.00, stockValue: 0, outOfStock: true },
  { id: 6, name: '[Product name 6]', sku: 'SKU-0006', currency: 'USD', cashPrice: 15.00, creditPrice: 14.00, wholesalePrice: 13.00, inStock: 320, unitCost: 9.50, stockValue: 3040.00 },
];

function fmt(val, cur) {
  return `${cur}  ${val.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
}

export default function Products() {
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currencyFilter, setCurrencyFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');
  const { t } = useLanguage();

  let filtered = products;
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(p => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
  }
  if (currencyFilter !== 'All') filtered = filtered.filter(p => p.currency === currencyFilter);
  if (stockFilter === 'Low') filtered = filtered.filter(p => p.lowStock);
  else if (stockFilter === 'Out') filtered = filtered.filter(p => p.outOfStock);

  const belowMin = products.filter(p => p.lowStock || p.outOfStock).length;

  const columns = [
    { header: t.product, accessor: 'name' },
    { header: t.cashPrice || 'Cash price', accessor: 'cashPrice' },
    { header: t.creditPrice || 'Credit price', accessor: 'creditPrice' },
    { header: t.wholesalePrice || 'Wholesale price', accessor: 'wholesalePrice' },
    { header: t.inStockCol || 'In stock', accessor: 'inStock' },
    { header: t.unitCost || 'Unit cost', accessor: 'unitCost' },
    { header: t.stockValueAtCost || 'Stock value (at cost)', accessor: 'stockValue' },
  ];

  const handleExport = () => {
    exportToCSV(filtered, columns, 'products-inventory');
    setToast(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">{t.productsAndInventory}</h1>
          <span className="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-0.5">Sample data</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Download className="w-4 h-4" />
            Excel
          </button>
          <button className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            {t.openingStock || 'Opening stock'}
          </button>
          <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" />
            {t.newProduct || 'New product'}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.products || 'Products'}</div>
          <div className="text-2xl font-bold text-gray-900"><AnimStat value={312} /></div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">USD</span>
            {t.inventoryValueAtCost || 'Inventory value (at cost)'}
          </div>
          <div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">USD</span><AnimStat value={111440} />.00</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover border-l-2 border-l-teal-400">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">Kz</span>
            {t.inventoryValueAtCost || 'Inventory value (at cost)'}
          </div>
          <div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span><AnimStat value={1865000} />.00</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.belowMinimum || 'Below minimum'}</div>
          <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center text-lg font-bold">{belowMin}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.search}</label>
            <div className="relative">
              <input
                type="text"
                placeholder={t.nameOrSku || 'Name or SKU'}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="input-field"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.sellingCurrency || 'Selling currency'}</label>
            <select value={currencyFilter} onChange={e => setCurrencyFilter(e.target.value)} className="input-field">
              <option value="All">{t.all}</option>
              <option value="USD">USD</option>
              <option value="Kz">Kz</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.stockStatus || 'Stock status'}</label>
            <select value={stockFilter} onChange={e => setStockFilter(e.target.value)} className="input-field">
              <option value="All">{t.all}</option>
              <option value="Low">{t.lowStock}</option>
              <option value="Out">{t.outOfStock}</option>
            </select>
          </div>
          <button
            onClick={() => { /* filters are already reactive */ }}
            className="px-6 py-2.5 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"
          >
            {t.apply || 'Apply'}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50/50">
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.product}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.cashPrice || 'Cash price'}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.creditPrice || 'Credit price'}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.wholesalePrice || 'Wholesale price'}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.inStockCol || 'In stock'}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.unitCost || 'Unit cost'}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.stockValueAtCost || 'Stock value (at cost)'}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                <td className="py-3 px-4">
                  <div>
                    <span className="text-teal-600 font-medium">{p.name}</span>
                    <span className={`ml-2 text-xs font-medium px-1.5 py-0.5 rounded ${p.currency === 'USD' ? 'bg-gray-100 text-gray-600' : 'bg-teal-50 text-teal-700'}`}>
                      {p.currency}
                    </span>
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5">{p.sku}</div>
                </td>
                <td className="text-right py-3 px-4 tabular-nums text-gray-600">
                  <span className="text-xs text-gray-400 mr-1">{p.currency}</span>{p.cashPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td className="text-right py-3 px-4 tabular-nums text-gray-600">
                  <span className="text-xs text-gray-400 mr-1">{p.currency}</span>{p.creditPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td className="text-right py-3 px-4 tabular-nums text-gray-600">
                  <span className="text-xs text-gray-400 mr-1">{p.currency}</span>{p.wholesalePrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td className="text-right py-3 px-4 tabular-nums">
                  <span className={p.outOfStock ? 'text-gray-900' : p.lowStock ? 'text-gray-900' : 'text-gray-900'}>
                    {p.inStock.toLocaleString()}
                  </span>
                  {p.lowStock && <span className="ml-2 text-xs font-medium text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">Low</span>}
                  {p.outOfStock && <span className="ml-2 text-xs font-medium text-red-600 bg-red-50 px-1.5 py-0.5 rounded">Out</span>}
                </td>
                <td className="text-right py-3 px-4 tabular-nums text-gray-600">
                  <span className="text-xs text-gray-400 mr-1">{p.currency}</span>{p.unitCost.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td className="text-right py-3 px-4 tabular-nums font-medium text-gray-900">
                  <span className="text-xs text-gray-400 mr-1">{p.currency}</span>{p.stockValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 text-sm text-gray-500">
          <span>{t.showing} 1–{filtered.length} {t.of} 312</span>
          <div className="flex items-center gap-1">
            <button className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500">Prev</button>
            <button className="px-3 py-1 rounded-lg bg-navy-900 text-white font-medium">1</button>
            <button className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500">2</button>
            <button className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500">Next</button>
          </div>
        </div>
      </div>

      {/* Footer note */}
      <p className="text-xs text-gray-400 opacity-0 animate-slide-up" style={{ animationDelay: '0.2s' }}>
        Each product has one selling currency and three prices. Inventory value is at cost, not selling price. Creating a product adds no stock; stock comes from opening stock, receipts or returns.
      </p>

      <Modal open={modal} onClose={() => setModal(false)} title={t.newProduct || 'New product'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.product} *</label>
            <input type="text" placeholder={t.product} className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.sku}</label>
              <input type="text" placeholder="SKU-XXXX" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.sellingCurrency || 'Selling currency'}</label>
              <select className="input-field">
                <option>USD</option>
                <option>Kz</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.cashPrice || 'Cash price'}</label>
              <input type="text" placeholder="0.00" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.creditPrice || 'Credit price'}</label>
              <input type="text" placeholder="0.00" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.wholesalePrice || 'Wholesale price'}</label>
              <input type="text" placeholder="0.00" className="input-field" />
            </div>
          </div>
          <p className="text-xs text-gray-400 italic">{t.formComingSoon}</p>
        </div>
      </Modal>

      <Toast message={t.exportSuccess} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}
