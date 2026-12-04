import { useCallback, useEffect, useState } from 'react';
import { Plus, Download, RefreshCw } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';
import { exportToCSV } from '../utils/exportCSV';
import NewProductForm from '../components/NewProductForm';
import { useAnimatedCounter } from '../utils/useAnimatedCounter';

function AnimStat({ value, prefix = '' }) {
  const { count, ref } = useAnimatedCounter(Number(value) || 0);
  return <span ref={ref}>{prefix}{count.toLocaleString()}</span>;
}

const money = (value, currency) => `${currency} ${fmtAmount(value)}`;

export default function Products() {
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const [rows, setRows] = useState([]);
  const [allRows, setAllRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currencyFilter, setCurrencyFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');
  const { t, lang } = useLanguage();

  // The table asks the API for what it shows, so a large catalogue does not come down the wire
  // just to be filtered in the browser.
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (currencyFilter !== 'All') params.set('currency', currencyFilter);
    if (stockFilter === 'Low') params.set('stockStatus', 'low');
    if (stockFilter === 'Out') params.set('stockStatus', 'out');
    try {
      const res = await api.get(`/products?${params.toString()}`);
      setRows(res.data || []);
      setTotal(res.total ?? (res.data || []).length);
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setLoading(false);
    }
  }, [searchQuery, currencyFilter, stockFilter, lang]);

  useEffect(() => {
    const timer = setTimeout(load, searchQuery ? 300 : 0);
    return () => clearTimeout(timer);
  }, [load, searchQuery]);

  // The cards above the table always describe the whole catalogue, not the filtered view,
  // and they reload after a product is added so the count and the values stay true.
  const loadCards = useCallback(() => {
    api.get('/products')
      .then((res) => setAllRows(res.data || []))
      .catch(() => { /* the table error is already shown */ });
  }, []);

  useEffect(() => { loadCards(); }, [loadCards]);

  const sumByCurrency = (list, field) => list.reduce(
    (acc, p) => {
      const key = p.currency === 'Kz' ? 'kz' : 'usd';
      acc[key] += Number(p[field]) || 0;
      return acc;
    },
    { usd: 0, kz: 0 },
  );
  const stockValue = sumByCurrency(allRows, 'stockValue');
  const belowMin = allRows.filter((p) => p.lowStock || Number(p.stock) === 0).length;

  const columns = [
    { header: t.product, accessor: 'name' },
    { header: t.cashPrice || 'Cash price', accessor: 'cashPrice' },
    { header: t.creditPrice || 'Credit price', accessor: 'creditPrice' },
    { header: t.wholesalePrice || 'Wholesale price', accessor: 'wholesalePrice' },
    { header: t.inStockCol || 'In stock', accessor: 'stock' },
    { header: t.unitCost || 'Unit cost', accessor: 'cost' },
    { header: t.stockValueAtCost || 'Stock value (at cost)', accessor: 'stockValue' },
  ];

  const handleExport = () => {
    exportToCSV(
      rows.map((p) => ({
        name: p.name,
        sku: p.sku,
        currency: p.currency,
        cashPrice: p.prices?.cash ?? p.price,
        creditPrice: p.prices?.credit ?? p.price,
        wholesalePrice: p.prices?.wholesale ?? p.price,
        stock: p.stock,
        cost: p.cost,
        stockValue: p.stockValue,
      })),
      columns,
      'products-inventory',
    );
    setToast(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">{t.productsAndInventory}</h1>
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
          <div className="text-2xl font-bold text-gray-900"><AnimStat value={allRows.length} /></div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">USD</span>
            {t.inventoryValueAtCost || 'Inventory value (at cost)'}
          </div>
          <div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">USD</span><AnimStat value={stockValue.usd} />.00</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover border-l-2 border-l-teal-400">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">Kz</span>
            {t.inventoryValueAtCost || 'Inventory value (at cost)'}
          </div>
          <div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span><AnimStat value={stockValue.kz} />.00</div>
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
            {error ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-sm text-red-600">
                  <div className="flex items-center justify-center gap-2">
                    {error}
                    <button onClick={load} className="inline-flex items-center gap-1 font-medium text-teal-600">
                      <RefreshCw className="w-3.5 h-3.5" /> {t.retry}
                    </button>
                  </div>
                </td>
              </tr>
            ) : loading ? (
              <tr>
                <td colSpan={7} className="py-10 text-center">
                  <span className="inline-block w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-sm text-gray-400">{t.noData}</td>
              </tr>
            ) : (
              rows.map((p) => {
                const cash = p.prices?.cash ?? p.price;
                const credit = p.prices?.credit ?? p.price;
                const wholesale = p.prices?.wholesale ?? p.price;
                const out = Number(p.stock) === 0;
                return (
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
                      <span className="text-xs text-gray-400 mr-1">{p.currency}</span>{fmtAmount(cash)}
                    </td>
                    <td className="text-right py-3 px-4 tabular-nums text-gray-600">
                      <span className="text-xs text-gray-400 mr-1">{p.currency}</span>{fmtAmount(credit)}
                    </td>
                    <td className="text-right py-3 px-4 tabular-nums text-gray-600">
                      <span className="text-xs text-gray-400 mr-1">{p.currency}</span>{fmtAmount(wholesale)}
                    </td>
                    <td className="text-right py-3 px-4 tabular-nums text-gray-900">
                      {Number(p.stock || 0).toLocaleString()}
                      {p.lowStock && !out && <span className="ml-2 text-xs font-medium text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">{t.lowStock}</span>}
                      {out && <span className="ml-2 text-xs font-medium text-red-600 bg-red-50 px-1.5 py-0.5 rounded">{t.outOfStock}</span>}
                    </td>
                    <td className="text-right py-3 px-4 tabular-nums text-gray-600">
                      <span className="text-xs text-gray-400 mr-1">{p.currency}</span>{fmtAmount(p.cost)}
                    </td>
                    <td className="text-right py-3 px-4 tabular-nums font-medium text-gray-900">
                      <span className="text-xs text-gray-400 mr-1">{p.currency}</span>{fmtAmount(p.stockValue)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 text-sm text-gray-500">
          <span>{t.showing} {rows.length} {t.of} {total}</span>
        </div>
      </div>

      {/* Footer note */}
      <p className="text-xs text-gray-400 opacity-0 animate-slide-up" style={{ animationDelay: '0.2s' }}>
        Each product has one selling currency and three prices. Inventory value is at cost, not selling price. A new product can carry its opening stock; later stock arrives through receipts and returns.
      </p>

      <Modal open={modal} onClose={() => setModal(false)} title={t.newProduct || 'New product'} footer={false}>
        <NewProductForm onSaved={() => { setModal(false); setToast(true); load(); loadCards(); }} />
      </Modal>

      <Toast message={t.exportSuccess} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}
