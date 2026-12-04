import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Download, Ship, RefreshCw } from 'lucide-react';
import Modal from '../components/Modal';
import NewContainerForm from '../components/NewContainerForm';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';
import { exportToCSV } from '../utils/exportCSV';

// Containers come from /api/containers (which knows the shipment stage), local purchases and
// receipts from /api/purchases. Container orders are excluded there so rows never appear twice.
const purchaseType = (type) => {
  const t = String(type || '').toUpperCase();
  if (t === 'LOCAL_PURCHASE') return 'Local';
  if (t === 'CONTAINER_RECEIPT') return 'Receipt';
  return 'Container';
};

const purchaseStatus = (status) => {
  const s = String(status || '').toUpperCase();
  if (s === 'DRAFT') return 'Draft';
  if (s === 'AWAITING_RECEIPT') return 'Awaiting receipt';
  if (s === 'PARTIAL') return 'Partial';
  if (s === 'RECEIVED') return 'Received';
  if (s === 'CANCELLED') return 'Cancelled';
  return status || '—';
};

const typeBadge = {
  Container: 'bg-blue-50 text-blue-700',
  Receipt: 'bg-teal-50 text-teal-700',
  Local: 'bg-purple-50 text-purple-700',
};

const statusBadge = {
  'In Transit': 'bg-amber-50 text-amber-700',
  Arrived: 'bg-teal-50 text-teal-700',
  Received: 'bg-emerald-50 text-emerald-700',
  Processing: 'bg-amber-50 text-amber-700',
  Cleared: 'bg-emerald-50 text-emerald-700',
  Partial: 'bg-amber-50 text-amber-700',
  Draft: 'bg-gray-100 text-gray-600',
  'Awaiting receipt': 'bg-amber-50 text-amber-700',
  Cancelled: 'bg-red-50 text-red-700',
};

export default function PurchasingContainers() {
  const [tab, setTab] = useState('all');
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState('');
  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState(null);
  // The stats endpoint returns one unlabelled total; containers are USD today, but if a Kz
  // container ever exists its value must not be shown as USD, so the card is split by currency.
  const [containerValue, setContainerValue] = useState({ usd: 0, kz: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { t, lang } = useLanguage();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [containers, purchases, stat] = await Promise.all([
        api.get('/containers'),
        api.get('/purchases'),
        api.get('/containers/stats'),
      ]);
      const containerRows = (containers.data || []).map((c) => ({
        id: c.id,
        ref: c.ref,
        date: String(c.date || c.departure || '').slice(0, 10),
        supplier: c.supplier,
        type: 'Container',
        status: c.status,
        usd: c.currency === 'USD' ? Number(c.totalCost || 0) : 0,
        kz: c.currency === 'Kz' ? Number(c.totalCost || 0) : 0,
        items: c.items,
        canReceive: c.status === 'Arrived',
      }));
      const purchaseRows = (purchases.data || [])
        .filter((o) => String(o.type || '').toUpperCase() !== 'CONTAINER_ORDER')
        .map((o) => ({
          id: o.id,
          ref: o.number,
          date: String(o.date || '').slice(0, 10),
          supplier: o.supplier,
          type: purchaseType(o.type),
          status: purchaseStatus(o.status),
          usd: Number((o.total && o.total.usd) || 0),
          kz: Number((o.total && o.total.kz) || 0),
          items: o.quantity,
          canReceive: ['DRAFT', 'AWAITING_RECEIPT', 'PARTIAL'].includes(String(o.status || '').toUpperCase()),
        }));
      setContainerValue(containerRows.reduce((acc, c) => {
        if (c.kz > 0) acc.kz += c.kz; else acc.usd += c.usd;
        return acc;
      }, { usd: 0, kz: 0 }));
      setRows([...containerRows, ...purchaseRows].sort((a, b) => String(b.date).localeCompare(String(a.date))));
      setStats(stat.data || null);
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    if (tab === 'all') return rows;
    const wanted = tab === 'container' ? 'Container' : tab === 'receipt' ? 'Receipt' : 'Local';
    return rows.filter((o) => o.type === wanted);
  }, [rows, tab]);

  const columns = [
    { header: t.reference, accessor: 'ref' },
    { header: t.date, accessor: 'date' },
    { header: t.supplier, accessor: 'supplier' },
    { header: t.type, accessor: 'type' },
    { header: t.status, accessor: 'status' },
    { header: t.totalUsdCol, accessor: 'totalUsd' },
    { header: t.totalKzCol, accessor: 'totalKz' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">{t.purchasingContainers}</h1>
          <button onClick={load} title={t.retry} className="text-gray-400 hover:text-teal-600 transition-colors">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => { exportToCSV(filtered, columns, 'purchasing'); setToast(t.exportSuccess); }} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Download className="w-4 h-4" />
            Excel
          </button>
          <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" />
            {t.newContainer}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.totalContainers}</div>
          <div className="text-2xl font-bold text-gray-900">{stats ? stats.totalContainers : '—'}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.inTransit}</div>
          <div className="text-2xl font-bold text-amber-600">{stats ? stats.inTransit : '—'}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.arrived}</div>
          <div className="text-2xl font-bold text-teal-600">{stats ? stats.arrived : '—'}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.totalValue}</div>
          <div className="text-2xl font-bold text-gray-900 tabular-nums"><span className="text-sm text-gray-400 font-normal mr-1">USD</span>{stats ? fmtAmount(containerValue.usd) : '—'}</div>
          {containerValue.kz > 0 && (
            <div className="text-sm font-semibold text-gray-600 tabular-nums mt-1"><span className="text-xs text-gray-400 font-normal mr-1">Kz</span>{fmtAmount(containerValue.kz)}</div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5 w-fit opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        {[
          { key: 'all', label: t.all },
          { key: 'container', label: t.containerOrders },
          { key: 'receipt', label: t.receipts },
          { key: 'local', label: t.local },
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setTab(f.key)}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all duration-200 ${tab === f.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50/50">
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.reference}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.date}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.supplier}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.type}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.status}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.totalUsdCol}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.totalKzCol}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.items}</th>
              <th className="w-24"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} className="py-10 text-center">
                  <span className="inline-block w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={9} className="py-10 text-center text-sm text-red-600">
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
                <td colSpan={9} className="py-10 text-center text-sm text-gray-400">{t.noData}</td>
              </tr>
            ) : (
              filtered.map(o => (
                <tr key={`${o.type}-${o.id}`} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Ship className="w-4 h-4 text-teal-500" />
                      <span className="text-teal-600 font-medium">{o.ref}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-600 whitespace-nowrap">{o.date || '—'}</td>
                  <td className="py-3 px-4 text-gray-700">{o.supplier || '—'}</td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeBadge[o.type]}`}>{o.type}</span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusBadge[o.status] || 'bg-gray-100 text-gray-600'}`}>{o.status}</span>
                  </td>
                  <td className="text-right py-3 px-4 tabular-nums text-gray-600 whitespace-nowrap">
                    {o.usd > 0 ? <><span className="text-xs text-gray-400 mr-1">USD</span>{fmtAmount(o.usd)}</> : <span className="text-gray-300">&mdash;</span>}
                  </td>
                  <td className="text-right py-3 px-4 tabular-nums text-gray-600 whitespace-nowrap">
                    {o.kz > 0 ? <><span className="text-xs text-gray-400 mr-1">Kz</span>{fmtAmount(o.kz)}</> : <span className="text-gray-300">&mdash;</span>}
                  </td>
                  <td className="text-right py-3 px-4 tabular-nums text-gray-600">{o.items}</td>
                  <td className="py-3 px-4">
                    {o.canReceive && (
                      <button disabled title="Receive is not wired to the API yet" className="text-xs font-medium text-gray-400 border border-gray-200 rounded-lg px-3 py-1 cursor-not-allowed">
                        {t.receive}
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 text-sm text-gray-500">
          <span>{filtered.length ? `${t.showing} 1–${filtered.length} ${t.of} ${filtered.length}` : t.noData}</span>
          <div className="flex items-center gap-1">
            <button disabled className="px-3 py-1 rounded-lg border border-gray-200 text-gray-300 cursor-not-allowed">{t.prev}</button>
            <button disabled className="px-3 py-1 rounded-lg bg-navy-900 text-white font-medium opacity-70 cursor-default">1</button>
            <button disabled className="px-3 py-1 rounded-lg border border-gray-200 text-gray-300 cursor-not-allowed">{t.next}</button>
          </div>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={t.newContainer} footer={false}>
        <NewContainerForm onSaved={(res) => { setModal(false); setToast(res && res.data ? `${res.data.ref} — ${res.data.currency} ${res.data.totalCost}` : 'Saved'); load(); }} />
      </Modal>

      <Toast message={toast} show={!!toast} onClose={() => setToast('')} />
    </div>
  );
}
