import { Link } from 'react-router-dom';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Download, RefreshCw } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';
import { exportToCSV } from '../utils/exportCSV';
import NewSupplierForm from '../components/NewSupplierForm';

// The API stores the supplier type as LOCAL / EXTERNAL; the screen shows Local / External.
const typeLabel = (value) => String(value || '').toUpperCase() === 'LOCAL' ? 'Local' : 'External';

const typeBadge = {
  Local: 'bg-teal-50 text-teal-700',
  External: 'bg-purple-50 text-purple-700',
};

export default function Suppliers() {
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [currencyFilter, setCurrencyFilter] = useState('All');
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { t, lang } = useLanguage();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/suppliers');
      setRows(res.data || []);
      setTotal(res.total ?? (res.data || []).length);
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((s) => {
      const type = typeLabel(s.type);
      if (q && !(`${s.name || ''} ${s.phone || ''} ${s.code || ''}`.toLowerCase().includes(q))) return false;
      if (typeFilter !== 'All' && type !== typeFilter) return false;
      if (currencyFilter !== 'All' && s.defaultCurrency !== currencyFilter) return false;
      return true;
    });
  }, [rows, searchQuery, typeFilter, currencyFilter]);

  const stats = useMemo(() => rows.reduce((acc, s) => {
    acc.usd += Number(s.balanceUsd || 0);
    acc.kz += Number(s.balanceKz || 0);
    if (typeLabel(s.type) === 'Local') acc.local += 1; else acc.external += 1;
    return acc;
  }, { usd: 0, kz: 0, local: 0, external: 0 }), [rows]);

  const weOweText = (s) => {
    const primary = s.defaultCurrency === 'Kz' ? Number(s.balanceKz || 0) : Number(s.balanceUsd || 0);
    const other = s.defaultCurrency === 'Kz' ? Number(s.balanceUsd || 0) : Number(s.balanceKz || 0);
    return { primary, other, otherCurrency: s.defaultCurrency === 'Kz' ? 'USD' : 'Kz' };
  };

  const exportRows = filtered.map((s) => ({
    name: s.name,
    type: typeLabel(s.type),
    currency: s.defaultCurrency,
    phone: s.phone,
    weOwe: weOweText(s).primary,
    lastActivity: s.lastActivity ? String(s.lastActivity).slice(0, 10) : '',
  }));
  const columns = [
    { header: t.supplier, accessor: 'name' },
    { header: t.supplierType, accessor: 'type' },
    { header: t.currency, accessor: 'currency' },
    { header: t.phone, accessor: 'phone' },
    { header: t.weOwe, accessor: 'weOwe' },
    { header: t.lastActivity, accessor: 'lastActivity' },
  ];

  const handleExport = () => {
    exportToCSV(exportRows, columns, 'suppliers');
    setToast(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">{t.suppliers}</h1>
          <button onClick={load} title={t.retry} className="text-gray-400 hover:text-teal-600 transition-colors">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Download className="w-4 h-4" />
            Excel
          </button>
          <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" />
            {t.newSupplier}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.suppliers}</div>
          <div className="text-2xl font-bold text-gray-900">{total}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">USD</span>
            {t.weOwe}
          </div>
          <div className="text-2xl font-bold text-gray-900 tabular-nums"><span className="text-sm text-gray-400 font-normal mr-1">USD</span>{fmtAmount(stats.usd)}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover border-l-2 border-l-teal-400">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">Kz</span>
            {t.weOwe}
          </div>
          <div className="text-2xl font-bold text-gray-900 tabular-nums"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span>{fmtAmount(stats.kz)}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.local} / {t.external}</div>
          <div className="text-2xl font-bold text-gray-900 tabular-nums">{stats.local} / {stats.external}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.search}</label>
            <input type="text" placeholder={t.searchSuppliers} value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.supplierType}</label>
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="input-field">
              <option value="All">{t.all}</option>
              <option value="Local">{t.local}</option>
              <option value="External">{t.external}</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.currency}</label>
            <select value={currencyFilter} onChange={e => setCurrencyFilter(e.target.value)} className="input-field">
              <option value="All">{t.all}</option>
              <option value="USD">USD</option>
              <option value="Kz">Kz</option>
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
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.supplier}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.supplierType}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.currency}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.phone}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.weOwe}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.lastActivity}</th>
              <th className="w-10"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="py-10 text-center">
                  <span className="inline-block w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
                </td>
              </tr>
            ) : error ? (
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
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-sm text-gray-400">{t.noData}</td>
              </tr>
            ) : (
              filtered.map(s => {
                const owe = weOweText(s);
                return (
                  <tr key={s.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                    <td className="py-3 px-4">
                      <Link to={`/suppliers/${s.id}`} className="text-teal-600 font-medium hover:underline">{s.name}</Link>
                      <div className="text-xs text-gray-400">{s.code}</div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeBadge[typeLabel(s.type)]}`}>{typeLabel(s.type)}</span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${s.defaultCurrency === 'USD' ? 'bg-gray-100 text-gray-600' : 'bg-teal-50 text-teal-700'}`}>{s.defaultCurrency}</span>
                    </td>
                    <td className="py-3 px-4 text-gray-600 whitespace-nowrap">{s.phone || '—'}</td>
                    <td className="text-right py-3 px-4 tabular-nums font-medium text-gray-900 whitespace-nowrap">
                      <span className="text-xs text-gray-400 mr-1">{s.defaultCurrency}</span>{fmtAmount(owe.primary)}
                      {owe.other ? <div className="text-[11px] font-normal text-gray-400">{owe.otherCurrency} {fmtAmount(owe.other)}</div> : null}
                    </td>
                    <td className="py-3 px-4 text-gray-500 whitespace-nowrap">{s.lastActivity ? String(s.lastActivity).slice(0, 10) : '—'}</td>
                    <td className="py-3 px-2"></td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 text-sm text-gray-500">
          <span>{filtered.length ? `${t.showing} 1–${filtered.length} ${t.of} ${total}` : t.noData}</span>
          <div className="flex items-center gap-1">
            <button disabled className="px-3 py-1 rounded-lg border border-gray-200 text-gray-300 cursor-not-allowed">{t.prev}</button>
            <button disabled className="px-3 py-1 rounded-lg bg-navy-900 text-white font-medium opacity-70 cursor-default">1</button>
            <button disabled className="px-3 py-1 rounded-lg border border-gray-200 text-gray-300 cursor-not-allowed">{t.next}</button>
          </div>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={t.newSupplier} footer={false}>
        <NewSupplierForm onSaved={() => { setModal(false); setToast(true); load(); }} />
      </Modal>

      <Toast message={t.exportSuccess} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}
