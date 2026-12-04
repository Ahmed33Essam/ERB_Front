import { useCallback, useEffect, useState } from 'react';
import { Plus, Download, Info, RefreshCw } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';
import { exportToCSV } from '../utils/exportCSV';
import NewExpenseForm from '../components/NewExpenseForm';

const categoryLabel = (value) => String(value || '').replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase());



export default function Expenses() {
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const [rows, setRows] = useState([]);
  const [allRows, setAllRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { t, lang } = useLanguage();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/expenses');
      setRows(res.data || []);
      setTotal(res.total ?? (res.data || []).length);
      setAllRows(res.data || []);
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => { load(); }, [load]);

  const totals = allRows.reduce(
    (acc, e) => (e.currency === 'USD' ? { ...acc, usd: acc.usd + Number(e.amount || 0) } : { ...acc, kz: acc.kz + Number(e.amount || 0) }),
    { usd: 0, kz: 0 },
  );

  const columns = [
    { header: t.reference, accessor: 'ref' },
    { header: t.date, accessor: 'date' },
    { header: t.category, accessor: 'category' },
    { header: t.description, accessor: 'description' },
    { header: t.totalUsdCol, accessor: 'amountUsd' },
    { header: t.totalKzCol, accessor: 'amountKz' },
    { header: t.cashbox, accessor: 'cashbox' },
    { header: t.user, accessor: 'createdByName' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">{t.expenses}</h1>
                  </div>
        <div className="flex items-center gap-2">
          <button onClick={() => { exportToCSV(rows.map((e) => ({ ...e, category: categoryLabel(e.category) })), columns, 'expenses'); setToast(true); }} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Download className="w-4 h-4" />
            Excel
          </button>
          <button className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            {t.lumpSumEntry}
          </button>
          <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" />
            {t.recordExpense}
          </button>
        </div>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-xl p-4 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <Info className="w-5 h-5 text-blue-500 mt-0.5 shrink-0" />
        <p className="text-sm text-blue-700 leading-relaxed">Expenses are deducted from the selected cashbox. Use "Lump-sum entry" to record multiple expenses as one entry. Categories help organize expenses for reporting.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.totalExpenses}</div>
          <div className="text-2xl font-bold text-gray-900">{allRows.length.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">USD</span>
            {t.totalUsd}
          </div>
          <div className="text-2xl font-bold text-red-600"><span className="text-sm text-gray-400 font-normal mr-1">USD</span>{fmtAmount(totals.usd)}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover border-l-2 border-l-teal-400">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">Kz</span>
            {t.totalKz}
          </div>
          <div className="text-2xl font-bold text-red-600"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span>{fmtAmount(totals.kz)}</div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50/50">
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.reference}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.date}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.category}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.description}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.totalUsdCol}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.totalKzCol}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.cashbox}</th>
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
              rows.map((e) => (
                <tr key={e.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="text-teal-600 font-medium">{e.number}</span>
                  </td>
                  <td className="py-3 px-4 text-gray-600 whitespace-nowrap">{e.date}</td>
                  <td className="py-3 px-4 text-gray-700">{categoryLabel(e.category)}</td>
                  <td className="py-3 px-4 text-gray-600 min-w-[16rem]">{e.description}</td>
                  <td className="text-right py-3 px-4 tabular-nums text-gray-600">
                    {e.currency === 'USD' ? <><span className="text-xs text-gray-400 mr-1">USD</span>{fmtAmount(e.amount)}</> : <span className="text-gray-300">&mdash;</span>}
                  </td>
                  <td className="text-right py-3 px-4 tabular-nums text-gray-600">
                    {e.currency === 'Kz' ? <><span className="text-xs text-gray-400 mr-1">Kz</span>{fmtAmount(e.amount)}</> : <span className="text-gray-300">&mdash;</span>}
                  </td>
                  <td className="py-3 px-4 text-gray-500 whitespace-nowrap">{e.cashbox || '—'}</td>
                  <td className="py-3 px-4 text-gray-500 whitespace-nowrap">{e.createdByName || '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 text-sm text-gray-500">
          <span>{t.showing} {rows.length} {t.of} {total}</span>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={t.recordExpense} footer={false}>
        <NewExpenseForm onSaved={() => { setModal(false); setToast(true); load(); }} />
      </Modal>

      <Toast message={t.exportSuccess} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}
