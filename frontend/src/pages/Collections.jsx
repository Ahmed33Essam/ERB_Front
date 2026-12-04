import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Download, RefreshCw } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import NewCollectionForm from '../components/NewCollectionForm';
import NewSupplierPaymentForm from '../components/NewSupplierPaymentForm';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';
import { exportToCSV } from '../utils/exportCSV';

export default function Collections() {
  const [tab, setTab] = useState('collections');
  const [params, setParams] = useSearchParams();
  const [presetCustomer, setPresetCustomer] = useState(params.get('customer') || '');
  const [lastReceipt, setLastReceipt] = useState(null);
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState('');
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cashboxes, setCashboxes] = useState({});
  const [paidOut, setPaidOut] = useState({ usd: 0, kz: 0 });
  const { t, lang } = useLanguage();

  // Collections carry the cashbox id only, so the name comes from the cashbox list.
  useEffect(() => {
    api.get('/cashboxes')
      .then((res) => {
        const map = {};
        (res.data || []).forEach((b) => { map[b.id] = b.name; });
        setCashboxes(map);
      })
      .catch(() => { /* names fall back to a dash */ });
  }, []);

  // Opening this page from a customer ("Collect payment") starts the form for that customer.
  useEffect(() => {
    const wanted = params.get('customer');
    if (wanted) { setPresetCustomer(wanted); setTab('collections'); setModal(true); }
  }, [params]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (tab === 'collections') {
        const res = await api.get('/collections');
        setRows(res.data || []);
        setTotal(res.total ?? (res.data || []).length);
      } else {
        const res = await api.get('/supplier-payments');
        setRows(res.data || []);
        setTotal(res.total ?? (res.data || []).length);
        setPaidOut({ usd: res.totals?.usd || 0, kz: res.totals?.kz || 0 });
      }
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setLoading(false);
    }
  }, [tab, lang]);

  useEffect(() => { load(); }, [load]);

  const collected = rows.reduce(
    (acc, r) => {
      if (tab !== 'collections' || r.rawStatus !== 'POSTED') return acc;
      if (r.currency === 'USD') acc.usd += Number(r.amount || 0);
      else acc.kz += Number(r.amount || 0);
      return acc;
    },
    { usd: 0, kz: 0 },
  );

  const displayRows = rows.map((r) => ({
    id: r.id,
    number: r.number,
    // Collections answer a day string; supplier payments answer a full timestamp.
    date: r.date ? String(r.date).slice(0, 10) : '',
    party: tab === 'collections' ? r.customer : r.supplier,
    amount: r.amount,
    currency: r.currency,
    rate: r.rate,
    applied: tab === 'collections' ? r.appliedAmount : r.settledAmount,
    cashbox: tab === 'collections' ? (cashboxes[r.cashboxId] || '—') : (r.cashbox || '—'),
    status: r.status,
  }));

  const columns = [
    { header: t.receiptNo, accessor: 'number' },
    { header: t.date, accessor: 'date' },
    { header: tab === 'collections' ? t.customer : t.supplier, accessor: 'party' },
    { header: t.amountPaid, accessor: 'amount' },
    { header: t.rate, accessor: 'rate' },
    { header: t.appliedToDebt, accessor: 'applied' },
    { header: t.cashbox, accessor: 'cashbox' },
  ];

  const handleExport = () => {
    exportToCSV(displayRows, columns, tab === 'collections' ? 'collections' : 'supplier-payments');
    setToast(t.exportSuccess);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">{t.collectionsPayments}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Download className="w-4 h-4" />
            Excel
          </button>
          <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" />
            {tab === 'collections' ? t.newCollection : t.newPayment}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.totalCollected}</div>
          <div className="text-2xl font-bold text-emerald-600"><span className="text-sm text-gray-400 font-normal mr-1">USD</span>{fmtAmount(tab === 'collections' ? collected.usd : 0)}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover border-l-2 border-l-teal-400">
          <div className="text-sm text-gray-500 mb-1">{t.totalCollected}</div>
          <div className="text-2xl font-bold text-emerald-600"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span>{fmtAmount(tab === 'collections' ? collected.kz : 0)}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.totalPaidOut}</div>
          <div className="text-2xl font-bold text-red-600"><span className="text-sm text-gray-400 font-normal mr-1">USD</span>{fmtAmount(tab === 'payments' ? paidOut.usd : 0)}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.totalPaidOut}</div>
          <div className="text-2xl font-bold text-red-600"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span>{fmtAmount(tab === 'payments' ? paidOut.kz : 0)}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5 w-fit opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <button
          onClick={() => setTab('collections')}
          className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all duration-200 ${tab === 'collections' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
        >
          {t.customerCollections}
        </button>
        <button
          onClick={() => setTab('payments')}
          className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all duration-200 ${tab === 'payments' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
        >
          {t.supplierPayments}
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50/50">
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.receiptNo}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.date}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{tab === 'collections' ? t.customer : t.supplier}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.amountPaid}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.rate}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.appliedToDebt}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.cashbox}</th>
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
            ) : displayRows.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-sm text-gray-400">{t.noData}</td>
              </tr>
            ) : (
              displayRows.map((row) => (
                <tr key={row.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                  <td className="py-3 px-4">
                    <span className="text-teal-600 font-medium">{row.number}</span>
                  </td>
                  <td className="py-3 px-4 text-gray-600">{row.date}</td>
                  <td className="py-3 px-4 text-gray-700">{row.party || '—'}</td>
                  <td className="text-right py-3 px-4 tabular-nums font-medium text-gray-900">
                    <span className="text-xs text-gray-400 mr-1">{row.currency}</span>
                    {fmtAmount(row.amount)}
                  </td>
                  <td className="text-right py-3 px-4 tabular-nums text-gray-500">{row.rate ?? '—'}</td>
                  <td className="text-right py-3 px-4 tabular-nums text-gray-600">
                    <span className="text-xs text-gray-400 mr-1">{row.currency}</span>
                    {fmtAmount(row.applied)}
                  </td>
                  <td className="py-3 px-4 text-gray-500">{row.cashbox}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 text-sm text-gray-500">
          <span>{t.showing} {displayRows.length} {t.of} {total}</span>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={tab === 'collections' ? t.newCollection : t.newPayment} footer={false}>
        {tab === 'collections' ? (
          <NewCollectionForm
            customerId={presetCustomer}
            onSaved={(res) => {
              setModal(false);
              setPresetCustomer('');
              setParams({}, { replace: true });
              setLastReceipt(res && res.data ? res.data : null);
              setToast(res && res.data ? `${res.data.number} — ${res.data.amount} ${res.data.currency}` : 'Saved');
              load();
            }}
          />
        ) : (
          <NewSupplierPaymentForm
            onSaved={(res) => {
              setModal(false);
              setLastReceipt(res && res.data ? res.data : null);
              setToast(res && res.data ? `${res.data.number} — ${res.data.amount} ${res.data.currency}` : 'Saved');
              load();
            }}
          />
        )}
      </Modal>

      <Toast message={toast} show={!!toast} onClose={() => setToast('')} />
    </div>
  );
}
