import { useState } from 'react';
import { Plus, Download, Info } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import { exportToCSV } from '../utils/exportCSV';

const expenses = [
  { id: 1, ref: 'EXP-0001', date: '2026-12-01', category: '[Category 1]', description: 'Office rent - December 2026', amountUsd: 1500.00, amountKz: 0, cashbox: 'USD Cashbox', user: '[User name]' },
  { id: 2, ref: 'EXP-0002', date: '2026-11-30', category: '[Category 2]', description: 'Fuel for delivery truck', amountUsd: 350.00, amountKz: 0, cashbox: 'USD Cashbox', user: '[User name]' },
  { id: 3, ref: 'EXP-0003', date: '2026-11-29', category: '[Category 3]', description: 'Electricity bill - November', amountUsd: 0, amountKz: 180000, cashbox: 'Kz Cashbox', user: '[User name]' },
  { id: 4, ref: 'EXP-0004', date: '2026-11-28', category: '[Category 4]', description: 'Warehouse AC repair', amountUsd: 450.00, amountKz: 0, cashbox: 'USD Cashbox', user: '[User name]' },
  { id: 5, ref: 'EXP-0005', date: '2026-11-28', category: '[Category 1]', description: 'Warehouse rent - December', amountUsd: 2000.00, amountKz: 0, cashbox: 'USD Cashbox', user: '[User name]' },
  { id: 6, ref: 'EXP-0006', date: '2026-11-27', category: '[Category 2]', description: 'Customs clearance agent fees', amountUsd: 850.00, amountKz: 0, cashbox: 'USD Cashbox', user: '[User name]' },
];

export default function Expenses() {
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const { t } = useLanguage();

  const columns = [
    { header: t.reference, accessor: 'ref' },
    { header: t.date, accessor: 'date' },
    { header: t.category, accessor: 'category' },
    { header: t.description, accessor: 'description' },
    { header: t.totalUsdCol, accessor: 'amountUsd' },
    { header: t.totalKzCol, accessor: 'amountKz' },
    { header: t.cashbox, accessor: 'cashbox' },
    { header: t.user, accessor: 'user' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">{t.expenses}</h1>
          <span className="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-0.5">{t.sampleData}</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => { exportToCSV(expenses, columns, 'expenses'); setToast(true); }} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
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
          <div className="text-2xl font-bold text-gray-900">{expenses.length}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">USD</span>
            {t.totalUsd}
          </div>
          <div className="text-2xl font-bold text-red-600"><span className="text-sm text-gray-400 font-normal mr-1">USD</span>5,150.00</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover border-l-2 border-l-teal-400">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">Kz</span>
            {t.totalKz}
          </div>
          <div className="text-2xl font-bold text-red-600"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span>180,000</div>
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
            {expenses.map(e => (
              <tr key={e.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors cursor-pointer">
                <td className="py-3 px-4">
                  <span className="text-teal-600 font-medium">{e.ref}</span>
                </td>
                <td className="py-3 px-4 text-gray-600">{e.date}</td>
                <td className="py-3 px-4 text-gray-700">{e.category}</td>
                <td className="py-3 px-4 text-gray-600">{e.description}</td>
                <td className="text-right py-3 px-4 tabular-nums text-gray-600">
                  {e.amountUsd > 0 ? <><span className="text-xs text-gray-400 mr-1">USD</span>{e.amountUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}</> : <span className="text-gray-300">&mdash;</span>}
                </td>
                <td className="text-right py-3 px-4 tabular-nums text-gray-600">
                  {e.amountKz > 0 ? <><span className="text-xs text-gray-400 mr-1">Kz</span>{e.amountKz.toLocaleString()}</> : <span className="text-gray-300">&mdash;</span>}
                </td>
                <td className="py-3 px-4 text-gray-500">{e.cashbox}</td>
                <td className="py-3 px-4 text-gray-500">{e.user}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 text-sm text-gray-500">
          <span>{t.showing} 1–{expenses.length} {t.of} {expenses.length}</span>
          <div className="flex items-center gap-1">
            <button className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500">{t.prev}</button>
            <button className="px-3 py-1 rounded-lg bg-navy-900 text-white font-medium">1</button>
            <button className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500">{t.next}</button>
          </div>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={t.recordExpense}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.category} *</label>
              <select className="input-field">
                <option>[Category 1]</option>
                <option>[Category 2]</option>
                <option>[Category 3]</option>
                <option>[Category 4]</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.amount} *</label>
              <input type="text" placeholder="0.00" className="input-field" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.description} *</label>
            <input type="text" placeholder={t.description} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.cashbox}</label>
            <select className="input-field">
              <option>{t.usdCashbox}</option>
              <option>{t.kzCashbox}</option>
            </select>
          </div>
          <p className="text-xs text-gray-400 italic">{t.formComingSoon}</p>
        </div>
      </Modal>

      <Toast message={t.exportSuccess} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}
