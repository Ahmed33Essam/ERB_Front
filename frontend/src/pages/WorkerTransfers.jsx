import { useCallback, useEffect, useState } from 'react';
import { Plus, Download, RefreshCw } from 'lucide-react';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import NewWorkerTransferForm from '../components/NewWorkerTransferForm';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { exportToCSV } from '../utils/exportCSV';

export default function WorkerTransfers() {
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
      const res = await api.get('/transfers');
      setRows((res.data || []).map((x) => ({
        id: x.id,
        ref: x.ref,
        from: x.from || '—',
        to: x.to || '—',
        product: x.product || x.sku || '—',
        qty: x.qty,
        date: String(x.date || '').slice(0, 10),
        status: x.status || '—',
        notes: x.notes || '',
        invoiceNumber: x.invoiceNumber || '',
      })));
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => { load(); }, [load]);

  const columns = [
    { header: t.reference, accessor: 'ref', render: (row) => <span className="font-medium text-teal-600">{row.ref}</span> },
    { header: t.from, accessor: 'from' },
    { header: t.to, accessor: 'to' },
    { header: t.product, accessor: 'product' },
    { header: t.qty, accessor: 'qty', align: 'right' },
    { header: t.date, accessor: 'date' },
    { header: t.status, accessor: 'status', render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900">{t.workerTransfers}</h1>
            <button onClick={load} title={t.retry} className="text-gray-400 hover:text-teal-600 transition-colors">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
          <p className="text-sm text-gray-500 mt-0.5">{t.internalStockTransfers}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => { exportToCSV(rows, columns, 'worker-transfers'); setToast(t.exportSuccess); }} className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Download className="w-4 h-4" />
            {t.export}
          </button>
          <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" />
            {t.newTransfer}
          </button>
        </div>
      </div>

      <div className="opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <DataTable columns={columns} data={rows} searchPlaceholder={t.searchTransfers} />
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={t.newTransfer} footer={false}>
        <NewWorkerTransferForm onSaved={(res) => { setModal(false); setToast(res && res.data ? `${res.data.ref} — ${res.data.status}` : 'Saved'); load(); }} />
      </Modal>

      <Toast message={toast} show={!!toast} onClose={() => setToast('')} />
    </div>
  );
}
