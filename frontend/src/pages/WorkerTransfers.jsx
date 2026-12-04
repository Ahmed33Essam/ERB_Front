import { useState } from 'react';
import { Plus, Download } from 'lucide-react';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import { exportToCSV } from '../utils/exportCSV';

const transfers = [
  { id: 1, ref: 'TRF-001', from: 'Main Warehouse', to: 'Worker A - Luanda', product: 'Product 1', qty: 20, date: '2026-11-28', status: 'Completed' },
  { id: 2, ref: 'TRF-002', from: 'Main Warehouse', to: 'Worker B - Benguela', product: 'Product 2', qty: 5, date: '2026-11-27', status: 'Completed' },
  { id: 3, ref: 'TRF-003', from: 'Worker A - Luanda', to: 'Worker C - Cabinda', product: 'Product 4', qty: 30, date: '2026-11-27', status: 'Pending' },
  { id: 4, ref: 'TRF-004', from: 'Main Warehouse', to: 'Worker A - Luanda', product: 'Product 7', qty: 15, date: '2026-11-26', status: 'Completed' },
  { id: 5, ref: 'TRF-005', from: 'Worker B - Benguela', to: 'Main Warehouse', product: 'Product 9', qty: 10, date: '2026-11-25', status: 'Completed' },
  { id: 6, ref: 'TRF-006', from: 'Main Warehouse', to: 'Worker D - Huambo', product: 'Product 3', qty: 3, date: '2026-11-25', status: 'Pending' },
  { id: 7, ref: 'TRF-007', from: 'Worker A - Luanda', to: 'Worker B - Benguela', product: 'Product 1', qty: 8, date: '2026-11-24', status: 'Completed' },
  { id: 8, ref: 'TRF-008', from: 'Main Warehouse', to: 'Worker C - Cabinda', product: 'Product 8', qty: 2, date: '2026-11-23', status: 'Completed' },
];

export default function WorkerTransfers() {
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const { t } = useLanguage();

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
          <h1 className="text-2xl font-bold text-gray-900">{t.workerTransfers}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{t.internalStockTransfers}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => { exportToCSV(transfers, columns, 'worker-transfers'); setToast(true); }} className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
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
        <DataTable columns={columns} data={transfers} searchPlaceholder={t.searchTransfers} />
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={t.newTransfer}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.from} *</label>
              <select className="input-field">
                <option>Main Warehouse</option>
                <option>Worker A - Luanda</option>
                <option>Worker B - Benguela</option>
                <option>Worker C - Cabinda</option>
                <option>Worker D - Huambo</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.to} *</label>
              <select className="input-field">
                <option>Main Warehouse</option>
                <option>Worker A - Luanda</option>
                <option>Worker B - Benguela</option>
                <option>Worker C - Cabinda</option>
                <option>Worker D - Huambo</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.product} *</label>
              <select className="input-field">
                {Array.from({ length: 12 }, (_, i) => <option key={i}>Product {i + 1}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.qty} *</label>
              <input type="number" placeholder="0" className="input-field" />
            </div>
          </div>
          <p className="text-xs text-gray-400 italic">{t.formComingSoon}</p>
        </div>
      </Modal>

      <Toast message={t.exportSuccess} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}
