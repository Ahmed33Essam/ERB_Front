import { useState } from 'react';
import { Plus, Download } from 'lucide-react';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import { exportToCSV } from '../utils/exportCSV';

const exchanges = [
  { id: 1, ref: 'EXC-001', customer: 'Ahmed Trading Co.', fromProduct: 'Product 1', toProduct: 'Product 2', qty: 2, date: '2026-11-28', reason: 'Defective unit', status: 'Completed' },
  { id: 2, ref: 'EXC-002', customer: 'Casa Nova Comercial', fromProduct: 'Product 2 (256GB)', toProduct: 'Product 2 (512GB)', qty: 1, date: '2026-11-27', reason: 'Customer upgrade', status: 'Completed' },
  { id: 3, ref: 'EXC-003', customer: 'Benguela Corp.', fromProduct: 'Product 7 (Black)', toProduct: 'Product 7 (Blue)', qty: 3, date: '2026-11-26', reason: 'Color preference', status: 'Pending' },
  { id: 4, ref: 'EXC-004', customer: 'Global Imports SA', fromProduct: 'Product 3', toProduct: 'Product 8', qty: 1, date: '2026-11-25', reason: 'Model change', status: 'Completed' },
  { id: 5, ref: 'EXC-005', customer: 'Luanda Supplies Ltd.', fromProduct: 'Product 9', toProduct: 'Product 9 (Pro)', qty: 5, date: '2026-11-24', reason: 'Specification upgrade', status: 'Completed' },
  { id: 6, ref: 'EXC-006', customer: 'Cabinda Wholesale', fromProduct: 'Product 4 (USB-C)', toProduct: 'Product 4 (Lightning)', qty: 10, date: '2026-11-23', reason: 'Compatibility', status: 'Cancelled' },
];

export default function ProductExchange() {
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const { t } = useLanguage();

  const columns = [
    { header: t.reference, accessor: 'ref', render: (row) => <span className="font-medium text-teal-600">{row.ref}</span> },
    { header: t.customer, accessor: 'customer' },
    { header: t.fromProduct, accessor: 'fromProduct' },
    { header: t.toProduct, accessor: 'toProduct' },
    { header: t.qty, accessor: 'qty', align: 'right' },
    { header: t.date, accessor: 'date' },
    { header: t.reason, accessor: 'reason' },
    { header: t.status, accessor: 'status', render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t.productExchange}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{t.trackExchanges}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => { exportToCSV(exchanges, columns, 'product-exchanges'); setToast(true); }} className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Download className="w-4 h-4" />
            {t.export}
          </button>
          <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" />
            {t.newExchange}
          </button>
        </div>
      </div>

      <div className="opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <DataTable columns={columns} data={exchanges} searchPlaceholder={t.searchExchanges} />
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={t.newExchange}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.customer} *</label>
            <select className="input-field">
              <option>Ahmed Trading Co.</option>
              <option>Casa Nova Comercial</option>
              <option>Global Imports SA</option>
              <option>Benguela Corp.</option>
              <option>Luanda Supplies Ltd.</option>
              <option>Cabinda Wholesale</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.fromProduct} *</label>
              <select className="input-field">
                {Array.from({ length: 12 }, (_, i) => <option key={i}>Product {i + 1}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.toProduct} *</label>
              <select className="input-field">
                {Array.from({ length: 12 }, (_, i) => <option key={i}>Product {i + 1}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.qty} *</label>
              <input type="number" placeholder="0" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.reason}</label>
              <input type="text" placeholder={t.reason} className="input-field" />
            </div>
          </div>
          <p className="text-xs text-gray-400 italic">{t.formComingSoon}</p>
        </div>
      </Modal>

      <Toast message={t.exportSuccess} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}
