import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Download, Upload, RefreshCw } from 'lucide-react';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';
import { exportToCSV } from '../utils/exportCSV';

const typeBadge = {
  CASH: 'bg-emerald-50 text-emerald-700',
  CREDIT: 'bg-amber-50 text-amber-700',
  WHOLESALE: 'bg-blue-50 text-blue-700',
};

export default function Customers() {
  const navigate = useNavigate();
  const { t, lang } = useLanguage();
  const [toast, setToast] = useState('');
  const [rows, setRows] = useState([]);
  const [allRows, setAllRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [balanceFilter, setBalanceFilter] = useState('All');

  const typeLabel = (type) => (
    type === 'CASH' ? t.cash : type === 'CREDIT' ? t.credit : type === 'WHOLESALE' ? t.wholesale : type
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (typeFilter !== 'All') params.set('type', typeFilter);
    try {
      const res = await api.get(`/customers?${params.toString()}`);
      setRows(res.data || []);
      setTotal(res.total ?? (res.data || []).length);
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setLoading(false);
    }
  }, [searchQuery, typeFilter, lang]);

  useEffect(() => {
    const timer = setTimeout(load, searchQuery ? 300 : 0);
    return () => clearTimeout(timer);
  }, [load, searchQuery]);

  // The cards describe the whole list, so they are read once without the filters.
  useEffect(() => {
    api.get('/customers')
      .then((res) => setAllRows(res.data || []))
      .catch(() => { /* the table error is already shown */ });
  }, []);

  const balances = allRows.reduce(
    (acc, c) => ({ usd: acc.usd + Number(c.balanceUsd || 0), kz: acc.kz + Number(c.balanceKz || 0) }),
    { usd: 0, kz: 0 },
  );
  const activeCount = allRows.filter((c) => c.isActive).length;

  const filtered = balanceFilter === 'With'
    ? rows.filter((c) => Number(c.balanceUsd) > 0 || Number(c.balanceKz) > 0)
    : balanceFilter === 'Zero'
      ? rows.filter((c) => !Number(c.balanceUsd) && !Number(c.balanceKz))
      : rows;

  const columns = [
    { header: t.customer, accessor: 'name' },
    { header: t.customerType, accessor: 'type' },
    { header: t.whatsapp, accessor: 'phone' },
    { header: t.balanceUsd, accessor: 'balanceUsd' },
    { header: t.balanceKz, accessor: 'balanceKz' },
    { header: t.lastActivity, accessor: 'lastActivity' },
  ];

  const handleExport = () => {
    exportToCSV(
      filtered.map((c) => ({ ...c, type: typeLabel(c.type) })),
      columns,
      'customers',
    );
    setToast(t.exportSuccess);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">{t.customers}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setToast(t.importSuccess)} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Upload className="w-4 h-4" />
            {t.import}
          </button>
          <button onClick={handleExport} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Download className="w-4 h-4" />
            Excel
          </button>
          <button onClick={() => navigate('/customers/new')} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" />
            {t.newCustomer}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.customers}</div>
          <div className="text-2xl font-bold text-gray-900">{allRows.length.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">USD</span>
            {t.balanceUsd}
          </div>
          <div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">USD</span>{fmtAmount(balances.usd)}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover border-l-2 border-l-teal-400">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">Kz</span>
            {t.balanceKz}
          </div>
          <div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span>{fmtAmount(balances.kz)}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.activeCustomers}</div>
          <div className="text-2xl font-bold text-gray-900">{activeCount.toLocaleString()}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.search}</label>
            <input type="text" placeholder={t.searchCustomers} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.customerType}</label>
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input-field">
              <option value="All">{t.all}</option>
              <option value="CASH">{t.cash}</option>
              <option value="CREDIT">{t.credit}</option>
              <option value="WHOLESALE">{t.wholesale}</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.balanceUsd}</label>
            <select value={balanceFilter} onChange={(e) => setBalanceFilter(e.target.value)} className="input-field">
              <option value="All">{t.all}</option>
              <option value="With">With balance</option>
              <option value="Zero">Zero balance</option>
            </select>
          </div>
          <button onClick={load} className="px-6 py-2.5 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            {t.apply}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50/50">
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.customer}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.customerType}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.whatsapp}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.balanceUsd}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.balanceKz}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.lastActivity}</th>
            </tr>
          </thead>
          <tbody>
            {error ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-sm text-red-600">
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
                <td colSpan={6} className="py-10 text-center">
                  <span className="inline-block w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-sm text-gray-400">{t.noData}</td>
              </tr>
            ) : (
              filtered.map((c) => (
                <tr key={c.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                  <td className="py-3 px-4">
                    <Link to={`/customers/${c.id}`} className="text-teal-600 font-medium hover:underline">{c.name}</Link>
                    {c.code && <div className="text-xs text-gray-400 mt-0.5">{c.code}</div>}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeBadge[c.type] || 'bg-gray-100 text-gray-600'}`}>{typeLabel(c.type)}</span>
                  </td>
                  <td className="py-3 px-4 text-gray-600">{c.phone || '—'}</td>
                  <td className="text-right py-3 px-4 tabular-nums font-medium text-gray-900">
                    <span className="text-xs text-gray-400 mr-1">USD</span>{fmtAmount(c.balanceUsd)}
                  </td>
                  <td className="text-right py-3 px-4 tabular-nums font-medium text-gray-900">
                    <span className="text-xs text-gray-400 mr-1">Kz</span>{fmtAmount(c.balanceKz)}
                  </td>
                  <td className="py-3 px-4 text-gray-500">{c.lastActivity || '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 text-sm text-gray-500">
          <span>{t.showing} {filtered.length} {t.of} {total}</span>
        </div>
      </div>

      <Toast message={toast} show={!!toast} onClose={() => setToast('')} />
    </div>
  );
}
