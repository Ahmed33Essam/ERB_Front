import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Download, Zap, FileText, RefreshCw } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';
import { exportToCSV } from '../utils/exportCSV';
import NewInvoiceForm from '../components/NewInvoiceForm';

const typeBadge = {
  CASH: 'bg-emerald-50 text-emerald-700',
  CREDIT: 'bg-amber-50 text-amber-700',
  WHOLESALE: 'bg-blue-50 text-blue-700',
};

const statusBadge = {
  Paid: 'bg-emerald-50 text-emerald-700',
  Partial: 'bg-blue-50 text-blue-700',
  Unpaid: 'bg-red-50 text-red-700',
  Draft: 'bg-gray-100 text-gray-600',
  Cancelled: 'bg-gray-100 text-gray-500',
};

export default function SalesInvoices() {
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const [rows, setRows] = useState([]);
  const [allRows, setAllRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const { t, lang } = useLanguage();

  const typeLabel = (type) => (
    type === 'CASH' ? t.cash : type === 'CREDIT' ? t.credit : type === 'WHOLESALE' ? t.wholesale : type
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (statusFilter !== 'All') params.set('status', statusFilter);
    try {
      const res = await api.get(`/invoices?${params.toString()}`);
      setRows(res.data || []);
      setTotal(res.total ?? (res.data || []).length);
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, lang]);

  useEffect(() => {
    const timer = setTimeout(load, search ? 300 : 0);
    return () => clearTimeout(timer);
  }, [load, search]);

  // The cards describe every invoice, so they read the unfiltered list and reload after a save.
  const loadCards = useCallback(() => {
    api.get('/invoices')
      .then((res) => setAllRows(res.data || []))
      .catch(() => { /* the table error is already shown */ });
  }, []);

  useEffect(() => { loadCards(); }, [loadCards]);

  const totals = allRows.reduce(
    (acc, inv) => ({
      usd: acc.usd + Number(inv.total?.usd || 0),
      kz: acc.kz + Number(inv.total?.kz || 0),
      drafts: acc.drafts + (inv.rawStatus === 'DRAFT' ? 1 : 0),
    }),
    { usd: 0, kz: 0, drafts: 0 },
  );

  const columns = [
    { header: t.documentNo, accessor: 'number' },
    { header: t.date, accessor: 'date' },
    { header: t.customer, accessor: 'customer' },
    { header: t.type, accessor: 'type' },
    { header: t.status, accessor: 'status' },
    { header: t.totalUsdCol, accessor: 'totalUsd' },
    { header: t.totalKzCol, accessor: 'totalKz' },
    { header: t.user, accessor: 'createdByName' },
  ];

  const handleExport = () => {
    exportToCSV(
      rows.map((inv) => ({
        number: inv.number,
        date: inv.date,
        customer: inv.customer,
        type: typeLabel(inv.type),
        status: inv.status,
        totalUsd: inv.total?.usd || 0,
        totalKz: inv.total?.kz || 0,
        createdByName: inv.createdBy?.name || '',
      })),
      columns,
      'sales-invoices',
    );
    setToast(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">{t.salesInvoices}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Download className="w-4 h-4" />
            Excel
          </button>
          <button className="flex items-center gap-1.5 px-4 py-2 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-all">
            <Zap className="w-4 h-4" />
            {t.quickCashSale}
          </button>
          <button className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <FileText className="w-4 h-4" />
            {t.proforma}
          </button>
          <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" />
            {t.newSalesInvoice}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.salesInvoices}</div>
          <div className="text-2xl font-bold text-gray-900">{allRows.length.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">USD</span>
            {t.totalSales}
          </div>
          <div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">USD</span>{fmtAmount(totals.usd)}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover border-l-2 border-l-teal-400">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">Kz</span>
            {t.totalSales}
          </div>
          <div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span>{fmtAmount(totals.kz)}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.draft}</div>
          <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-lg font-bold">{totals.drafts}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 opacity-0 animate-slide-up" style={{ animationDelay: '0.08s' }}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.search}</label>
            <input type="text" placeholder={t.documentNo} value={search} onChange={(e) => setSearch(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.status}</label>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field">
              <option value="All">{t.all}</option>
              <option value="PAID">{t.paid || 'Paid'}</option>
              <option value="PARTIAL">{t.partial || 'Partial'}</option>
              <option value="UNPAID">{t.unpaid || 'Unpaid'}</option>
            </select>
          </div>
          <button onClick={load} className="px-6 py-2.5 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            {t.apply}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50/50">
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.documentNo}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.date}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.customer}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.type}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.status}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.totalUsdCol}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.totalKzCol}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.user}</th>
            </tr>
          </thead>
          <tbody>
            {error ? (
              <tr>
                <td colSpan={8} className="py-10 text-center text-sm text-red-600">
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
                <td colSpan={8} className="py-10 text-center">
                  <span className="inline-block w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-10 text-center text-sm text-gray-400">{t.noData}</td>
              </tr>
            ) : (
              rows.map((inv) => (
                <tr key={inv.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                  <td className="py-3 px-4">
                    <Link to={`/sales-invoices/${inv.id}`} className="text-teal-600 font-medium hover:underline">{inv.number}</Link>
                    {inv.overdue && <span className="ml-2 text-xs font-medium text-red-600 bg-red-50 px-1.5 py-0.5 rounded">{inv.overdueDays}d</span>}
                  </td>
                  <td className="py-3 px-4 text-gray-600">{inv.date}</td>
                  <td className="py-3 px-4 text-gray-700">{inv.customer || (inv.walkIn ? t.walkIn || 'Walk-in' : '—')}</td>
                  <td className="py-3 px-4">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeBadge[inv.type] || 'bg-gray-100 text-gray-600'}`}>{typeLabel(inv.type)}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusBadge[inv.status] || 'bg-gray-100 text-gray-600'}`}>{inv.status}</span>
                  </td>
                  <td className="text-right py-3 px-4 tabular-nums text-gray-600">
                    {Number(inv.total?.usd) > 0 ? <><span className="text-xs text-gray-400 mr-1">USD</span>{fmtAmount(inv.total.usd)}</> : <span className="text-gray-300">&mdash;</span>}
                  </td>
                  <td className="text-right py-3 px-4 tabular-nums text-gray-600">
                    {Number(inv.total?.kz) > 0 ? <><span className="text-xs text-gray-400 mr-1">Kz</span>{fmtAmount(inv.total.kz)}</> : <span className="text-gray-300">&mdash;</span>}
                  </td>
                  <td className="py-3 px-4 text-gray-500">{inv.createdBy?.name || '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 text-sm text-gray-500">
          <span>{t.showing} {rows.length} {t.of} {total}</span>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={t.newSalesInvoice} footer={false}>
        <NewInvoiceForm onSaved={() => { setModal(false); setToast(true); load(); loadCards(); }} />
      </Modal>

      <Toast message={t.exportSuccess} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}
