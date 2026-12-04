import { useState } from 'react';
import { Plus, ArrowLeftRight, ArrowDownLeft, ArrowUpRight, Info } from 'lucide-react';
import Modal from '../components/Modal';
import { useLanguage } from '../context/LanguageContext';

const cashboxes = [
  { id: 'usd', name: 'USD Cashbox', currency: 'USD', symbol: '$', opening: '50,000.00', current: '73,540.00', inToday: 'USD 9,250.00', outToday: 'USD 14,000.00', color: 'from-teal-500 to-cyan-500' },
  { id: 'kz', name: 'Kz Cashbox', currency: 'Kz', symbol: 'Kz', opening: '5,000,000', current: '8,431,000', inToday: 'Kz 2,790,000', outToday: 'Kz 850,000', color: 'from-purple-500 to-pink-500' },
];

const history = [
  { id: 1, ref: 'CBX-001', date: '2026-11-28', cashbox: 'USD Cashbox', type: 'Inflow', description: 'Customer payment - [Customer name 1]', inflow: 'USD 4,250.00', outflow: '', user: '[User name]' },
  { id: 2, ref: 'CBX-002', date: '2026-11-28', cashbox: 'Kz Cashbox', type: 'Outflow', description: 'Supplier payment - [Supplier name 4]', inflow: '', outflow: 'Kz 850,000', user: '[User name]' },
  { id: 3, ref: 'CBX-003', date: '2026-11-27', cashbox: 'USD Cashbox', type: 'Transfer', description: 'Transfer to Kz Cashbox', inflow: '', outflow: 'USD 2,000.00', user: '[User name]' },
  { id: 4, ref: 'CBX-004', date: '2026-11-27', cashbox: 'Kz Cashbox', type: 'Inflow', description: 'Customer payment - [Customer name 3]', inflow: 'Kz 2,340,000', outflow: '', user: '[User name]' },
  { id: 5, ref: 'CBX-005', date: '2026-11-26', cashbox: 'USD Cashbox', type: 'Inflow', description: 'Customer payment - [Customer name 5]', inflow: 'USD 5,000.00', outflow: '', user: '[User name]' },
  { id: 6, ref: 'CBX-006', date: '2026-11-26', cashbox: 'USD Cashbox', type: 'Outflow', description: 'Expense - Office rent', inflow: '', outflow: 'USD 1,500.00', user: '[User name]' },
];

const typeColors = {
  Inflow: 'bg-emerald-50 text-emerald-700',
  Outflow: 'bg-red-50 text-red-700',
  Transfer: 'bg-blue-50 text-blue-700',
};

export default function Cashboxes() {
  const [filter, setFilter] = useState('all');
  const [movementModal, setMovementModal] = useState(false);
  const [transferModal, setTransferModal] = useState(false);
  const { t } = useLanguage();

  const filtered = filter === 'all' ? history : history.filter(h => h.cashbox.toLowerCase().includes(filter));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">{t.cashboxes}</h1>
          <span className="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-0.5">{t.sampleData}</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setTransferModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm text-teal-600 border border-teal-200 rounded-lg hover:bg-teal-50 transition-all">
            <ArrowLeftRight className="w-4 h-4" />
            {t.transferBetweenCashboxes}
          </button>
          <button onClick={() => setMovementModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" />
            {t.recordCashMovement}
          </button>
        </div>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-xl p-4 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <Info className="w-5 h-5 text-blue-500 mt-0.5 shrink-0" />
        <p className="text-sm text-blue-700 leading-relaxed">Cashboxes track cash by currency. Collections, supplier payments, and expenses automatically update the relevant cashbox. Use "Transfer" to move funds between cashboxes at a given exchange rate.</p>
      </div>

      {/* Cashbox cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        {cashboxes.map((box) => (
          <div key={box.id} className="bg-white rounded-xl border border-gray-200 p-5 card-hover">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${box.color} flex items-center justify-center text-white font-bold text-lg shadow-lg`}>
                  {box.symbol}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{box.currency === 'USD' ? t.usdCashbox : t.kzCashbox}</h3>
                  <span className="text-xs text-gray-400">{box.currency === 'USD' ? 'United States Dollar' : 'Angolan Kwanza'}</span>
                </div>
              </div>
              <button onClick={() => setTransferModal(true)} className="text-xs font-medium text-teal-600 border border-teal-200 rounded-lg px-3 py-1 hover:bg-teal-50 transition-all">
                {t.transfer}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-3">
              <div>
                <div className="text-xs text-gray-400 mb-0.5">{t.openingBalance}</div>
                <div className="text-sm font-semibold text-gray-700 tabular-nums">{box.currency} {box.opening}</div>
              </div>
              <div>
                <div className="text-xs text-gray-400 mb-0.5">{t.currentBalance}</div>
                <div className="text-lg font-bold text-gray-900 tabular-nums">{box.currency} {box.current}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <ArrowDownLeft className="w-4 h-4 text-emerald-500" />
                <div>
                  <div className="text-[10px] text-gray-400">{t.inflow} today</div>
                  <div className="text-sm font-medium text-emerald-600 tabular-nums">{box.inToday}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <ArrowUpRight className="w-4 h-4 text-red-500" />
                <div>
                  <div className="text-[10px] text-gray-400">{t.outflow} today</div>
                  <div className="text-sm font-medium text-red-600 tabular-nums">{box.outToday}</div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Cashbox movements section */}
      <div className="flex items-center justify-between opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        <h2 className="text-lg font-semibold text-gray-900">{t.cashboxMovements}</h2>
        <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5">
          {[{ key: 'all', label: t.all }, { key: 'usd', label: t.usdCashbox }, { key: 'kz', label: t.kzCashbox }].map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${filter === f.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Movements table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden opacity-0 animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50/50">
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.reference}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.date}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.cashbox}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.type}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.description}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.inflow}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.outflow}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.user}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(h => (
              <tr key={h.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                <td className="py-3 px-4">
                  <span className="text-teal-600 font-medium">{h.ref}</span>
                </td>
                <td className="py-3 px-4 text-gray-600">{h.date}</td>
                <td className="py-3 px-4 text-gray-700">{h.cashbox}</td>
                <td className="py-3 px-4">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${typeColors[h.type]}`}>
                    {h.type === 'Inflow' && <ArrowDownLeft className="w-3 h-3" />}
                    {h.type === 'Outflow' && <ArrowUpRight className="w-3 h-3" />}
                    {h.type === 'Transfer' && <ArrowLeftRight className="w-3 h-3" />}
                    {h.type}
                  </span>
                </td>
                <td className="py-3 px-4 text-gray-600">{h.description}</td>
                <td className="text-right py-3 px-4">
                  {h.inflow ? <span className="text-emerald-600 font-medium tabular-nums">{h.inflow}</span> : <span className="text-gray-300">&mdash;</span>}
                </td>
                <td className="text-right py-3 px-4">
                  {h.outflow ? <span className="text-red-600 font-medium tabular-nums">{h.outflow}</span> : <span className="text-gray-300">&mdash;</span>}
                </td>
                <td className="py-3 px-4 text-gray-500">{h.user}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 text-sm text-gray-500">
          <span>{t.showing} 1–{filtered.length} {t.of} {filtered.length}</span>
          <div className="flex items-center gap-1">
            <button className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500">{t.prev}</button>
            <button className="px-3 py-1 rounded-lg bg-navy-900 text-white font-medium">1</button>
            <button className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500">{t.next}</button>
          </div>
        </div>
      </div>

      <Modal open={movementModal} onClose={() => setMovementModal(false)} title={t.recordCashMovement}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.type} *</label>
              <select className="input-field">
                <option>{t.inflow}</option>
                <option>{t.outflow}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.cashbox} *</label>
              <select className="input-field">
                <option>{t.usdCashbox}</option>
                <option>{t.kzCashbox}</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.amount} *</label>
            <input type="text" placeholder="0.00" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.description}</label>
            <input type="text" placeholder={t.description} className="input-field" />
          </div>
          <p className="text-xs text-gray-400 italic">{t.formComingSoon}</p>
        </div>
      </Modal>

      <Modal open={transferModal} onClose={() => setTransferModal(false)} title={t.transferBetweenCashboxes}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.from} *</label>
              <select className="input-field">
                <option>{t.usdCashbox}</option>
                <option>{t.kzCashbox}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.to} *</label>
              <select className="input-field">
                <option>{t.kzCashbox}</option>
                <option>{t.usdCashbox}</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.amount} *</label>
              <input type="text" placeholder="0.00" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.rate}</label>
              <input type="text" placeholder="920" className="input-field" />
            </div>
          </div>
          <p className="text-xs text-gray-400 italic">{t.formComingSoon}</p>
        </div>
      </Modal>
    </div>
  );
}
