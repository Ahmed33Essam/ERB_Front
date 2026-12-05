import { useCallback, useEffect, useState } from 'react';
import { Plus, Download, Info, RefreshCw } from 'lucide-react';
import Modal from '../components/Modal';
import NewReturnForm from '../components/NewReturnForm';
import PurchaseReturnsTab from '../components/PurchaseReturnsTab';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { canSeePurchaseReturns } from '../lib/access';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';
import { exportToCSV } from '../utils/exportCSV';

// Settlement comes from the backend's own fields, not from a guess: a posted return records how much
// was refunded in cash and how much was credited to the customer's account, a damaged-goods return
// records neither (the goods go back to damaged stock and nothing is paid back), and a cancelled or
// draft return never settled anything.
const money = (m) => Number((m && m.usd) || 0) + Number((m && m.kz) || 0);

const settlementOf = (r) => {
  const status = String(r.status || '').toUpperCase();
  if (status === 'CANCELLED') return 'Cancelled';
  if (status === 'DRAFT') return 'Draft';
  const refunded = money(r.refunded);
  const credited = money(r.credited);
  if (refunded > 0 && credited > 0) return 'Refunded + credit';
  if (refunded > 0) return 'Refunded';
  if (credited > 0) return 'Credit note';
  return 'No settlement';
};

const settlementBadge = {
  Refunded: 'bg-emerald-50 text-emerald-700',
  'Credit note': 'bg-blue-50 text-blue-700',
  Pending: 'bg-amber-50 text-amber-700',
  Exchange: 'bg-purple-50 text-purple-700',
  Cancelled: 'bg-red-50 text-red-700',
  Draft: 'bg-gray-100 text-gray-600',
  'Refunded + credit': 'bg-emerald-50 text-emerald-700',
  'No settlement': 'bg-gray-100 text-gray-600',
};

export default function Returns() {
  const [modal, setModal] = useState(false);
  const [tab, setTab] = useState('customer');
  const [toast, setToast] = useState('');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { t, lang } = useLanguage();
  const { user } = useAuth();
  // The purchase returns list is a narrower role list than sales returns: a sales user is refused by the API,
  // so the tab is not offered to them at all.
  const purchaseTab = canSeePurchaseReturns(user);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/returns');
      setRows(res.data || []);
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => { load(); }, [load]);

  const columns = [
    { header: t.returnNo, accessor: 'returnNo' },
    { header: t.date, accessor: 'date' },
    { header: t.customer, accessor: 'customer' },
    { header: t.items, accessor: 'items' },
    { header: t.valueUsd, accessor: 'valueUsd' },
    { header: t.valueKz, accessor: 'valueKz' },
    { header: t.settlement, accessor: 'settlement' },
  ];

  // Customer returns and purchase returns live on one screen, the same way collections and supplier
  // payments do: the tab decides which list the page is showing.
  const tabBar = (
    <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1 w-fit">
      {[
        { key: 'customer', label: t.salesReturns || 'Sales returns' },
        ...(purchaseTab ? [{ key: 'purchase', label: t.purchaseReturns || 'Purchase returns' }] : []),
      ].map((x) => (
        <button
          key={x.key}
          onClick={() => setTab(x.key)}
          className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all duration-200 ${tab === x.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
        >
          {x.label}
        </button>
      ))}
    </div>
  );

  if (tab === 'purchase') {
    return (
      <div className="space-y-5">
        <div className="opacity-0 animate-slide-up">
          <h1 className="text-2xl font-bold text-gray-900">{t.returns}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{t.trackReturns || 'Track customer and supplier returns'}</p>
        </div>
        {tabBar}
        <PurchaseReturnsTab />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">{t.salesReturns}</h1>
          <button onClick={load} title={t.retry} className="text-gray-400 hover:text-teal-600 transition-colors">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => { exportToCSV(rows.map((r) => ({ returnNo: r.number, date: r.date, customer: r.customer, items: r.itemsCount, valueUsd: (r.total && r.total.usd) || 0, valueKz: (r.total && r.total.kz) || 0, settlement: settlementOf(r) })), columns, 'returns'); setToast(t.exportSuccess); }} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Download className="w-4 h-4" />
            Excel
          </button>
          <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" />
            {t.newReturn}
          </button>
        </div>
      </div>

      {tabBar}

      {/* Info banner */}
      <div className="flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-xl p-4 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <Info className="w-5 h-5 text-blue-500 mt-0.5 shrink-0" />
        <p className="text-sm text-blue-700 leading-relaxed">Returns reduce the customer's debt and add items back to stock. Settlement determines how the return value is handled: refund, credit note, or product exchange.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.totalReturns}</div>
          <div className="text-2xl font-bold text-gray-900">{rows.length}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">USD</span>
            {t.totalRefunded}
          </div>
          <div className="text-2xl font-bold text-gray-900 tabular-nums"><span className="text-sm text-gray-400 font-normal mr-1">USD</span>{fmtAmount(rows.filter((r) => String(r.status || '').toUpperCase() === 'POSTED').reduce((s, r) => s + Number((r.refunded && r.refunded.usd) || 0), 0))}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover border-l-2 border-l-teal-400">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">Kz</span>
            {t.totalRefunded}
          </div>
          <div className="text-2xl font-bold text-gray-900 tabular-nums"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span>{fmtAmount(rows.filter((r) => String(r.status || '').toUpperCase() === 'POSTED').reduce((s, r) => s + Number((r.refunded && r.refunded.kz) || 0), 0))}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.pending}</div>
          <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-lg font-bold">{rows.filter(r => settlementOf(r) === 'Draft').length}</div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50/50">
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.returnNo}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.date}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.customer}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.items}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.valueUsd}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.valueKz}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.settlement}</th>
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
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-sm text-gray-400">{t.noData}</td>
              </tr>
            ) : (
              rows.map(r => (
                <tr key={r.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="text-teal-600 font-medium">{r.number}</span>
                    {r.invoiceNumber ? <div className="text-xs text-gray-400">{r.invoiceNumber}</div> : null}
                  </td>
                  <td className="py-3 px-4 text-gray-600 whitespace-nowrap">{String(r.date || '').slice(0, 10)}</td>
                  <td className="py-3 px-4 text-gray-700">{r.customer || '—'}</td>
                  <td className="text-right py-3 px-4 tabular-nums text-gray-600">{r.itemsCount}</td>
                  <td className="text-right py-3 px-4 tabular-nums text-gray-600 whitespace-nowrap">
                    {(r.total && r.total.usd) ? <><span className="text-xs text-gray-400 mr-1">USD</span>{fmtAmount(r.total.usd)}</> : <span className="text-gray-300">&mdash;</span>}
                  </td>
                  <td className="text-right py-3 px-4 tabular-nums text-gray-600 whitespace-nowrap">
                    {(r.total && r.total.kz) ? <><span className="text-xs text-gray-400 mr-1">Kz</span>{fmtAmount(r.total.kz)}</> : <span className="text-gray-300">&mdash;</span>}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${settlementBadge[settlementOf(r)] || 'bg-gray-100 text-gray-600'}`}>{settlementOf(r)}</span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 text-sm text-gray-500">
          <span>{rows.length ? `${t.showing} 1–${rows.length} ${t.of} ${rows.length}` : t.noData}</span>
          <div className="flex items-center gap-1">
            <button disabled className="px-3 py-1 rounded-lg border border-gray-200 text-gray-300 cursor-not-allowed">{t.prev}</button>
            <button disabled className="px-3 py-1 rounded-lg bg-navy-900 text-white font-medium opacity-70 cursor-default">1</button>
            <button disabled className="px-3 py-1 rounded-lg border border-gray-200 text-gray-300 cursor-not-allowed">{t.next}</button>
          </div>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={t.newReturn} footer={false}>
        <NewReturnForm onSaved={(res) => { setModal(false); setToast(res && res.data ? `${res.data.number} — ${res.data.total ? res.data.total.usd : 0} USD` : 'Saved'); load(); }} />
      </Modal>

      <Toast message={toast} show={!!toast} onClose={() => setToast('')} />
    </div>
  );
}
