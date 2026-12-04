import { useState } from 'react';
import { Plus, Download, Zap, FileText } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import { exportToCSV } from '../utils/exportCSV';

const invoices = [
  { id: 1, docNo: 'INV-0001', date: '2026-11-28', customer: '[Customer name 1]', type: 'Cash', status: 'Posted', totalUsd: 4250.00, totalKz: 0, user: '[User name]' },
  { id: 2, docNo: 'INV-0002', date: '2026-11-27', customer: '[Customer name 2]', type: 'Credit', status: 'Posted', totalUsd: 1800.00, totalKz: 0, user: '[User name]' },
  { id: 3, docNo: 'INV-0003', date: '2026-11-27', customer: '[Customer name 3]', type: 'Wholesale', status: 'Posted', totalUsd: 0, totalKz: 2340000, user: '[User name]' },
  { id: 4, docNo: 'INV-0004', date: '2026-11-26', customer: '[Customer name 4]', type: 'Cash', status: 'Draft', totalUsd: 6100.00, totalKz: 0, user: '[User name]' },
  { id: 5, docNo: 'INV-0005', date: '2026-11-25', customer: '[Customer name 5]', type: 'Credit', status: 'Posted', totalUsd: 950.00, totalKz: 0, user: '[User name]' },
  { id: 6, docNo: 'INV-0006', date: '2026-11-25', customer: '[Customer name 6]', type: 'Wholesale', status: 'Posted', totalUsd: 8750.00, totalKz: 0, user: '[User name]' },
];

const typeBadge = {
  Cash: 'bg-emerald-50 text-emerald-700',
  Credit: 'bg-amber-50 text-amber-700',
  Wholesale: 'bg-blue-50 text-blue-700',
};

const statusBadge = {
  Posted: 'bg-teal-50 text-teal-700',
  Draft: 'bg-gray-100 text-gray-600',
};

export default function SalesInvoices() {
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const { t } = useLanguage();

  const columns = [
    { header: t.documentNo, accessor: 'docNo' },
    { header: t.date, accessor: 'date' },
    { header: t.customer, accessor: 'customer' },
    { header: t.type, accessor: 'type' },
    { header: t.status, accessor: 'status' },
    { header: t.totalUsdCol, accessor: 'totalUsd' },
    { header: t.totalKzCol, accessor: 'totalKz' },
    { header: t.user, accessor: 'user' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">{t.salesInvoices}</h1>
          <span className="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-0.5">{t.sampleData}</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => { exportToCSV(invoices, columns, 'sales-invoices'); setToast(true); }} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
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
          <div className="text-2xl font-bold text-gray-900">847</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">USD</span>
            {t.totalSales}
          </div>
          <div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">USD</span>21,850.00</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover border-l-2 border-l-teal-400">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">Kz</span>
            {t.totalSales}
          </div>
          <div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span>2,340,000</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.draft}</div>
          <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-lg font-bold">1</div>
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
            {invoices.map(inv => (
              <tr key={inv.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors cursor-pointer">
                <td className="py-3 px-4">
                  <span className="text-teal-600 font-medium">{inv.docNo}</span>
                </td>
                <td className="py-3 px-4 text-gray-600">{inv.date}</td>
                <td className="py-3 px-4 text-gray-700">{inv.customer}</td>
                <td className="py-3 px-4">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeBadge[inv.type]}`}>{inv.type}</span>
                </td>
                <td className="py-3 px-4">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusBadge[inv.status]}`}>{inv.status}</span>
                </td>
                <td className="text-right py-3 px-4 tabular-nums text-gray-600">
                  {inv.totalUsd > 0 ? <><span className="text-xs text-gray-400 mr-1">USD</span>{inv.totalUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}</> : <span className="text-gray-300">&mdash;</span>}
                </td>
                <td className="text-right py-3 px-4 tabular-nums text-gray-600">
                  {inv.totalKz > 0 ? <><span className="text-xs text-gray-400 mr-1">Kz</span>{inv.totalKz.toLocaleString()}</> : <span className="text-gray-300">&mdash;</span>}
                </td>
                <td className="py-3 px-4 text-gray-500">{inv.user}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 text-sm text-gray-500">
          <span>{t.showing} 1–{invoices.length} {t.of} 847</span>
          <div className="flex items-center gap-1">
            <button className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500">{t.prev}</button>
            <button className="px-3 py-1 rounded-lg bg-navy-900 text-white font-medium">1</button>
            <button className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500">2</button>
            <button className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500">{t.next}</button>
          </div>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={t.newSalesInvoice}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.customer} *</label>
            <select className="input-field">
              <option>[Customer name 1]</option>
              <option>[Customer name 2]</option>
              <option>[Customer name 3]</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.date}</label>
              <input type="date" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.type}</label>
              <select className="input-field">
                <option>{t.cash}</option>
                <option>{t.credit}</option>
                <option>{t.wholesale}</option>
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
