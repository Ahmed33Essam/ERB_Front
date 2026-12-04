import { useCallback, useEffect, useState } from 'react';
import { Plus, Download, RefreshCw } from 'lucide-react';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import NewExchangeForm from '../components/NewExchangeForm';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';
import { exportToCSV } from '../utils/exportCSV';

// Every line of the exchange, with its own quantity, so a multi-line exchange is never reduced to
// its first item.
function LineList({ lines }) {
  return (
    <div className="space-y-0.5">
      {lines.map((l, i) => (
        <div key={`${l.name}-${i}`} className="whitespace-nowrap">
          {l.name}
          <span className="text-gray-400"> ×{l.qty}</span>
        </div>
      ))}
    </div>
  );
}

export default function ProductExchange() {
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState('');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { t, lang } = useLanguage();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/exchanges');
      setRows((res.data || []).map((x) => {
        // The list DTO also carries a single fromProduct/toProduct/qty, but those are only the first
        // line. An exchange can have several lines on either side with different quantities, so the
        // row is built from the full line arrays and never collapses to the first item.
        const taken = (x.takenLines || []).map((l) => ({ name: l.nameSnapshot || l.skuSnapshot || '—', qty: l.quantity }));
        const given = (x.givenLines || []).map((l) => ({ name: l.nameSnapshot || l.skuSnapshot || '—', qty: l.quantity }));
        const takenList = taken.length ? taken : [{ name: x.fromProduct || x.fromSku || '—', qty: x.fromQty }];
        const givenList = given.length ? given : [{ name: x.toProduct || x.toSku || '—', qty: x.toQty }];
        const lineCount = takenList.length + givenList.length;
        return {
          id: x.id,
          ref: x.ref,
          customer: x.customer || '—',
          takenLines: takenList,
          givenLines: givenList,
          qtyLabel: lineCount > 2 ? `${lineCount} lines` : (x.qty ?? '—'),
          date: String(x.date || '').slice(0, 10),
          reason: x.reason || '—',
          status: x.status || '—',
          value: x.value,
          currency: x.currency,
        };
      }));
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => { load(); }, [load]);

  const columns = [
    { header: t.reference, accessor: 'ref', render: (row) => <span className="font-medium text-teal-600">{row.ref}</span> },
    { header: t.customer, accessor: 'customer' },
    { header: t.fromProduct, accessor: 'takenLines', render: (row) => <LineList lines={row.takenLines} /> },
    { header: t.toProduct, accessor: 'givenLines', render: (row) => <LineList lines={row.givenLines} /> },
    { header: t.qty, accessor: 'qtyLabel', align: 'right' },
    { header: t.date, accessor: 'date' },
    { header: t.reason, accessor: 'reason' },
    { header: t.status, accessor: 'status', render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900">{t.productExchange}</h1>
            <button onClick={load} title={t.retry} className="text-gray-400 hover:text-teal-600 transition-colors">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
          <p className="text-sm text-gray-500 mt-0.5">{t.trackExchanges}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => { exportToCSV(rows, columns, 'product-exchanges'); setToast(t.exportSuccess); }} className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Download className="w-4 h-4" />
            {t.export}
          </button>
          <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" />
            {t.newExchange}
          </button>
        </div>
      </div>

      {error ? (
        <div className="bg-white rounded-xl border border-gray-200 p-6 text-center text-sm text-red-600">
          <div className="flex items-center justify-center gap-2">
            {error}
            <button onClick={load} className="inline-flex items-center gap-1 font-medium text-teal-600">
              <RefreshCw className="w-3.5 h-3.5" /> {t.retry}
            </button>
          </div>
        </div>
      ) : loading ? (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
          <span className="inline-block w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <DataTable columns={columns} data={rows} searchPlaceholder={t.searchExchanges} />
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={t.newExchange} footer={false} wide>
        <NewExchangeForm
          onSaved={(res) => {
            const ref = res?.data?.ref;
            setModal(false);
            setToast(ref ? `${ref} — ${lang === 'ar' ? 'تم حفظ الاستبدال' : 'Exchange saved'}` : (lang === 'ar' ? 'تم حفظ الاستبدال' : 'Exchange saved'));
            load();
          }}
        />
      </Modal>

      <Toast message={toast} show={!!toast} onClose={() => setToast('')} />
    </div>
  );
}
