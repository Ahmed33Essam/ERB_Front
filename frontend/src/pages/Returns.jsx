import { useState } from 'react';
import { Plus, Download, Info } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import { exportToCSV } from '../utils/exportCSV';

const returns = [
  { id: 1, returnNo: 'RTN-0001', date: '2026-11-28', customer: '[Customer name 1]', items: 2, valueUsd: 600.00, valueKz: 0, settlement: 'Refunded', status: 'Completed' },
  { id: 2, returnNo: 'RTN-0002', date: '2026-11-27', customer: '[Customer name 3]', items: 3, valueUsd: 0, valueKz: 315000, settlement: 'Credit note', status: 'Completed' },
  { id: 3, returnNo: 'RTN-0003', date: '2026-11-26', customer: '[Customer name 2]', items: 1, valueUsd: 400.00, valueKz: 0, settlement: 'Pending', status: 'Pending' },
  { id: 4, returnNo: 'RTN-0004', date: '2026-11-25', customer: '[Customer name 5]', items: 1, valueUsd: 150.00, valueKz: 0, settlement: 'Refunded', status: 'Completed' },
  { id: 5, returnNo: 'RTN-0005', date: '2026-11-24', customer: '[Customer name 4]', items: 1, valueUsd: 320.00, valueKz: 0, settlement: 'Exchange', status: 'Completed' },
  { id: 6, returnNo: 'RTN-0006', date: '2026-11-23', customer: '[Customer name 6]', items: 2, valueUsd: 800.00, valueKz: 0, settlement: 'Refunded', status: 'Completed' },
];

const settlementBadge = {
  Refunded: 'bg-emerald-50 text-emerald-700',
  'Credit note': 'bg-blue-50 text-blue-700',
  Pending: 'bg-amber-50 text-amber-700',
  Exchange: 'bg-purple-50 text-purple-700',
};

export default function Returns() {
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const { t } = useLanguage();

  const columns = [
    { header: t.returnNo, accessor: 'returnNo' },
    { header: t.date, accessor: 'date' },
    { header: t.customer, accessor: 'customer' },
    { header: t.items, accessor: 'items' },
    { header: t.valueUsd, accessor: 'valueUsd' },
    { header: t.valueKz, accessor: 'valueKz' },
    { header: t.settlement, accessor: 'settlement' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">{t.salesReturns}</h1>
          <span className="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-0.5">{t.sampleData}</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => { exportToCSV(returns, columns, 'returns'); setToast(true); }} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Download className="w-4 h-4" />
            Excel
          </button>
          <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" />
            {t.newReturn}
          </button>
        </div>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-xl p-4 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <Info className="w-5 h-5 text-blue-500 mt-0.5 shrink-0" />
        <p className="text-sm text-blue-700 leading-relaxed">Returns reduce the customer's debt and add items back to stock. Settlement determines how the return value is handled: refund, credit note, or product exchange.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.totalReturns}</div>
          <div className="text-2xl font-bold text-gray-900">{returns.length}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">USD</span>
            {t.totalRefunded}
          </div>
          <div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">USD</span>2,270.00</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover border-l-2 border-l-teal-400">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">Kz</span>
            {t.totalRefunded}
          </div>
          <div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span>315,000</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.pending}</div>
          <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-lg font-bold">{returns.filter(r => r.status === 'Pending').length}</div>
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
            {returns.map(r => (
              <tr key={r.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors cursor-pointer">
                <td className="py-3 px-4">
                  <span className="text-teal-600 font-medium">{r.returnNo}</span>
                </td>
                <td className="py-3 px-4 text-gray-600">{r.date}</td>
                <td className="py-3 px-4 text-gray-700">{r.customer}</td>
                <td className="text-right py-3 px-4 tabular-nums text-gray-600">{r.items}</td>
                <td className="text-right py-3 px-4 tabular-nums text-gray-600">
                  {r.valueUsd > 0 ? <><span className="text-xs text-gray-400 mr-1">USD</span>{r.valueUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}</> : <span className="text-gray-300">&mdash;</span>}
                </td>
                <td className="text-right py-3 px-4 tabular-nums text-gray-600">
                  {r.valueKz > 0 ? <><span className="text-xs text-gray-400 mr-1">Kz</span>{r.valueKz.toLocaleString()}</> : <span className="text-gray-300">&mdash;</span>}
                </td>
                <td className="py-3 px-4">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${settlementBadge[r.settlement]}`}>{r.settlement}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 text-sm text-gray-500">
          <span>{t.showing} 1–{returns.length} {t.of} {returns.length}</span>
          <div className="flex items-center gap-1">
            <button className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500">{t.prev}</button>
            <button className="px-3 py-1 rounded-lg bg-navy-900 text-white font-medium">1</button>
            <button className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500">{t.next}</button>
          </div>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={t.newReturn}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.invoice} *</label>
              <select className="input-field">
                <option>INV-0001</option>
                <option>INV-0002</option>
                <option>INV-0003</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.settlement}</label>
              <select className="input-field">
                <option>Refund</option>
                <option>Credit note</option>
                <option>Exchange</option>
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
