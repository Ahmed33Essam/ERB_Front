import { useState } from 'react';
import { Plus, Download } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import { exportToCSV } from '../utils/exportCSV';

const customerCollections = [
  { id: 1, receiptNo: 'COL-0001', date: '2026-11-28', customer: '[Customer name 1]', amountPaid: 4250.00, currency: 'USD', rate: 920, appliedToDebt: 4250.00, cashbox: 'USD Cashbox' },
  { id: 2, receiptNo: 'COL-0002', date: '2026-11-27', customer: '[Customer name 3]', amountPaid: 2340000, currency: 'Kz', rate: 1, appliedToDebt: 2340000, cashbox: 'Kz Cashbox' },
  { id: 3, receiptNo: 'COL-0003', date: '2026-11-26', customer: '[Customer name 5]', amountPaid: 5000.00, currency: 'USD', rate: 920, appliedToDebt: 5000.00, cashbox: 'USD Cashbox' },
  { id: 4, receiptNo: 'COL-0004', date: '2026-11-25', customer: '[Customer name 6]', amountPaid: 450000, currency: 'Kz', rate: 1, appliedToDebt: 450000, cashbox: 'Kz Cashbox' },
  { id: 5, receiptNo: 'COL-0005', date: '2026-11-24', customer: '[Customer name 2]', amountPaid: 8000.00, currency: 'USD', rate: 920, appliedToDebt: 8000.00, cashbox: 'USD Cashbox' },
];

const supplierPaymentsList = [
  { id: 1, receiptNo: 'PAY-0001', date: '2026-11-28', supplier: '[Supplier name 1]', amountPaid: 25000.00, currency: 'USD', rate: 920, appliedToDebt: 25000.00, cashbox: 'USD Cashbox' },
  { id: 2, receiptNo: 'PAY-0002', date: '2026-11-25', supplier: '[Supplier name 2]', amountPaid: 12500.00, currency: 'USD', rate: 920, appliedToDebt: 12500.00, cashbox: 'USD Cashbox' },
  { id: 3, receiptNo: 'PAY-0003', date: '2026-11-23', supplier: '[Supplier name 4]', amountPaid: 850000, currency: 'Kz', rate: 1, appliedToDebt: 850000, cashbox: 'Kz Cashbox' },
];

export default function Collections() {
  const [tab, setTab] = useState('collections');
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const { t } = useLanguage();

  const data = tab === 'collections' ? customerCollections : supplierPaymentsList;

  const columns = [
    { header: t.receiptNo, accessor: 'receiptNo' },
    { header: t.date, accessor: 'date' },
    { header: tab === 'collections' ? t.customer : t.supplier, accessor: tab === 'collections' ? 'customer' : 'supplier' },
    { header: t.amountPaid, accessor: 'amountPaid' },
    { header: t.rate, accessor: 'rate' },
    { header: t.appliedToDebt, accessor: 'appliedToDebt' },
    { header: t.cashbox, accessor: 'cashbox' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">{t.collectionsPayments}</h1>
          <span className="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-0.5">{t.sampleData}</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => { exportToCSV(data, columns, 'collections'); setToast(true); }} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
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
          <div className="text-2xl font-bold text-emerald-600"><span className="text-sm text-gray-400 font-normal mr-1">USD</span>17,250.00</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover border-l-2 border-l-teal-400">
          <div className="text-sm text-gray-500 mb-1">{t.totalCollected}</div>
          <div className="text-2xl font-bold text-emerald-600"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span>2,790,000</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.totalPaidOut}</div>
          <div className="text-2xl font-bold text-red-600"><span className="text-sm text-gray-400 font-normal mr-1">USD</span>37,500.00</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.totalPaidOut}</div>
          <div className="text-2xl font-bold text-red-600"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span>850,000</div>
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
            {data.map(row => (
              <tr key={row.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors cursor-pointer">
                <td className="py-3 px-4">
                  <span className="text-teal-600 font-medium">{row.receiptNo}</span>
                </td>
                <td className="py-3 px-4 text-gray-600">{row.date}</td>
                <td className="py-3 px-4 text-gray-700">{row.customer || row.supplier}</td>
                <td className="text-right py-3 px-4 tabular-nums font-medium text-gray-900">
                  <span className="text-xs text-gray-400 mr-1">{row.currency}</span>
                  {row.amountPaid.toLocaleString('en-US', row.currency === 'USD' ? { minimumFractionDigits: 2 } : {})}
                </td>
                <td className="text-right py-3 px-4 tabular-nums text-gray-500">{row.rate}</td>
                <td className="text-right py-3 px-4 tabular-nums text-gray-600">
                  <span className="text-xs text-gray-400 mr-1">{row.currency}</span>
                  {row.appliedToDebt.toLocaleString('en-US', row.currency === 'USD' ? { minimumFractionDigits: 2 } : {})}
                </td>
                <td className="py-3 px-4 text-gray-500">{row.cashbox}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 text-sm text-gray-500">
          <span>{t.showing} 1–{data.length} {t.of} {data.length}</span>
          <div className="flex items-center gap-1">
            <button className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500">{t.prev}</button>
            <button className="px-3 py-1 rounded-lg bg-navy-900 text-white font-medium">1</button>
            <button className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500">{t.next}</button>
          </div>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={tab === 'collections' ? t.newCollection : t.newPayment}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{tab === 'collections' ? t.customer : t.supplier} *</label>
            <select className="input-field">
              <option>{tab === 'collections' ? '[Customer name 1]' : '[Supplier name 1]'}</option>
              <option>{tab === 'collections' ? '[Customer name 2]' : '[Supplier name 2]'}</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.amount} *</label>
              <input type="text" placeholder="0.00" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.cashbox}</label>
              <select className="input-field">
                <option>{t.usdCashbox}</option>
                <option>{t.kzCashbox}</option>
              </select>
            </div>
          </div>
          <p className="text-xs text-gray-400 italic">{t.formComingSoon}</p>
        </div>
      </Modal>

      <Toast message={t.exportSuccess} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}
