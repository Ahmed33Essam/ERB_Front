import { useCallback, useEffect, useState } from 'react';
import { Plus, ArrowLeftRight, ArrowDownLeft, ArrowUpRight, Info, RefreshCw } from 'lucide-react';
import Modal from '../components/Modal';
import NewCashboxForm from '../components/NewCashboxForm';
import NewCashMovementForm from '../components/NewCashMovementForm';
import NewTransferForm from '../components/NewTransferForm';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';

const boxStyles = {
  USD: { symbol: '$', color: 'from-teal-500 to-cyan-500', subtitle: 'United States Dollar' },
  Kz: { symbol: 'Kz', color: 'from-purple-500 to-pink-500', subtitle: 'Angolan Kwanza' },
};

const typeOf = (m) => {
  const cat = String(m.category || '').toUpperCase();
  if (cat.includes('TRANSFER')) return 'Transfer';
  return m.direction === 'OUT' ? 'Outflow' : 'Inflow';
};

// The cashbox model has no opening-balance column: the account's starting cash is the
// OPENING_BALANCE movement recorded when the box was created. The movements endpoint's
// summary.openingBalance is the balance before the first movement in the returned window,
// which is a different thing and must not be shown under this label.
const openingOf = (movements) => {
  const rows = (movements || []).filter((m) => String(m.category || '').toUpperCase() === 'OPENING_BALANCE');
  if (!rows.length) return null;
  return rows.reduce((sum, m) => sum + (m.direction === 'OUT' ? -1 : 1) * Number(m.amount || 0), 0);
};

const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const amountText = (currency, value) => `${currency} ${fmtAmount(value)}`;

const typeColors = {
  Inflow: 'bg-emerald-50 text-emerald-700',
  Outflow: 'bg-red-50 text-red-700',
  Transfer: 'bg-blue-50 text-blue-700',
};

export default function Cashboxes() {
  const [filter, setFilter] = useState('all');
  const [createModal, setCreateModal] = useState(false);
  const [movementModal, setMovementModal] = useState(false);
  const [transferModal, setTransferModal] = useState(false);
  const [boxes, setBoxes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { t, lang } = useLanguage();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/cashboxes');
      const list = res.data || [];
      const detailed = await Promise.all(list.map(async (box) => {
        try {
          const mv = await api.get(`/cashboxes/${box.id}/movements`);
          return { ...box, movements: mv.data || [], summary: mv.summary || null };
        } catch {
          return { ...box, movements: [], summary: null };
        }
      }));
      setBoxes(detailed);
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => { load(); }, [load]);

  const allMovements = boxes.flatMap((box) => (box.movements || []).map((m) => ({ ...m, boxName: box.name })));
  const filtered = (filter === 'all' ? allMovements : allMovements.filter((m) => m.currency === filter))
    .slice()
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));

  const today = todayKey();
  const todayTotals = (box) => (box.movements || []).reduce((acc, m) => {
    if (String(m.date).slice(0, 10) !== today) return acc;
    if (m.direction === 'OUT') acc.out += Number(m.amount || 0);
    else acc.in += Number(m.amount || 0);
    return acc;
  }, { in: 0, out: 0 });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">{t.cashboxes}</h1>
          <button onClick={load} title={t.retry} className="text-gray-400 hover:text-teal-600 transition-colors">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setCreateModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Plus className="w-4 h-4" />
            {L('newCashbox', 'New cashbox')}
          </button>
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
        {error ? (
          <div className="md:col-span-2 bg-white rounded-xl border border-gray-200 p-6 text-center text-sm text-red-600">
            <div className="flex items-center justify-center gap-2">
              {error}
              <button onClick={load} className="inline-flex items-center gap-1 font-medium text-teal-600">
                <RefreshCw className="w-3.5 h-3.5" /> {t.retry}
              </button>
            </div>
          </div>
        ) : loading ? (
          <div className="md:col-span-2 bg-white rounded-xl border border-gray-200 p-10 text-center">
            <span className="inline-block w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : boxes.length === 0 ? (
          <div className="md:col-span-2 bg-white rounded-xl border border-gray-200 p-10 text-center text-sm text-gray-400">{t.noData}</div>
        ) : (
          boxes.map((box) => {
            const style = boxStyles[box.currency] || { symbol: box.currency, color: 'from-slate-500 to-slate-700', subtitle: box.currency };
            const inOut = todayTotals(box);
            return (
              <div key={box.id} className="bg-white rounded-xl border border-gray-200 p-5 card-hover">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${style.color} flex items-center justify-center text-white font-bold text-lg shadow-lg`}>
                      {style.symbol}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{box.name}</h3>
                      <span className="text-xs text-gray-400">{style.subtitle}</span>
                    </div>
                  </div>
                  <button onClick={() => setTransferModal(true)} className="text-xs font-medium text-teal-600 border border-teal-200 rounded-lg px-3 py-1 hover:bg-teal-50 transition-all">
                    {t.transfer}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <div className="text-xs text-gray-400 mb-0.5">{t.openingBalance}</div>
                    <div className="text-sm font-semibold text-gray-700 tabular-nums" title={openingOf(box.movements) === null ? 'No opening balance was recorded for this cashbox' : ''}>
                      {openingOf(box.movements) === null ? '—' : amountText(box.currency, openingOf(box.movements))}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400 mb-0.5">{t.currentBalance}</div>
                    <div className="text-lg font-bold text-gray-900 tabular-nums">{amountText(box.currency, box.balance)}</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <ArrowDownLeft className="w-4 h-4 text-emerald-500" />
                    <div>
                      <div className="text-[10px] text-gray-400">{t.inflow} today</div>
                      <div className="text-sm font-medium text-emerald-600 tabular-nums">{amountText(box.currency, inOut.in)}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <ArrowUpRight className="w-4 h-4 text-red-500" />
                    <div>
                      <div className="text-[10px] text-gray-400">{t.outflow} today</div>
                      <div className="text-sm font-medium text-red-600 tabular-nums">{amountText(box.currency, inOut.out)}</div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Cashbox movements section */}
      <div className="flex items-center justify-between opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        <h2 className="text-lg font-semibold text-gray-900">{t.cashboxMovements}</h2>
        <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5">
          {[{ key: 'all', label: t.all }, { key: 'USD', label: t.usdCashbox }, { key: 'Kz', label: t.kzCashbox }].map((f) => (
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
            {loading ? (
              <tr>
                <td colSpan={8} className="py-10 text-center">
                  <span className="inline-block w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={8} className="py-10 text-center text-sm text-red-600">{error}</td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-10 text-center text-sm text-gray-400">{t.noData}</td>
              </tr>
            ) : (
              filtered.map((m) => {
                const kind = typeOf(m);
                return (
                  <tr key={m.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="text-teal-600 font-medium">{m.reference || m.referenceType || '—'}</span>
                    </td>
                    <td className="py-3 px-4 text-gray-600 whitespace-nowrap">{String(m.date).slice(0, 10)}</td>
                    <td className="py-3 px-4 text-gray-700 whitespace-nowrap">{m.boxName}</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${typeColors[kind]}`}>
                        {kind === 'Inflow' && <ArrowDownLeft className="w-3 h-3" />}
                        {kind === 'Outflow' && <ArrowUpRight className="w-3 h-3" />}
                        {kind === 'Transfer' && <ArrowLeftRight className="w-3 h-3" />}
                        {kind}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{m.description || '—'}</td>
                    <td className="text-right py-3 px-4 whitespace-nowrap">
                      {m.direction === 'IN' ? <span className="text-emerald-600 font-medium tabular-nums">{amountText(m.currency, m.amount)}</span> : <span className="text-gray-300">&mdash;</span>}
                    </td>
                    <td className="text-right py-3 px-4 whitespace-nowrap">
                      {m.direction === 'OUT' ? <span className="text-red-600 font-medium tabular-nums">{amountText(m.currency, m.amount)}</span> : <span className="text-gray-300">&mdash;</span>}
                    </td>
                    <td className="py-3 px-4 text-gray-500 whitespace-nowrap">{m.performedByName || '—'}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 text-sm text-gray-500">
          <span>{filtered.length ? `${t.showing} 1–${filtered.length} ${t.of} ${filtered.length}` : t.noData}</span>
          <div className="flex items-center gap-1">
            <button disabled className="px-3 py-1 rounded-lg border border-gray-200 text-gray-300 cursor-not-allowed">{t.prev}</button>
            <button disabled className="px-3 py-1 rounded-lg bg-navy-900 text-white font-medium opacity-70 cursor-default">1</button>
            <button disabled className="px-3 py-1 rounded-lg border border-gray-200 text-gray-300 cursor-not-allowed">{t.next}</button>
          </div>
        </div>
      </div>

      <Modal open={createModal} onClose={() => setCreateModal(false)} title={L('newCashbox', 'New cashbox')} footer={false}>
        <NewCashboxForm onSaved={() => { setCreateModal(false); load(); }} />
      </Modal>

      <Modal open={movementModal} onClose={() => setMovementModal(false)} title={t.recordCashMovement} footer={false}>
        <NewCashMovementForm onSaved={() => { setMovementModal(false); load(); }} />
      </Modal>

      <Modal open={transferModal} onClose={() => setTransferModal(false)} title={t.transferBetweenCashboxes} footer={false}>
        <NewTransferForm onSaved={() => { setTransferModal(false); load(); }} />
      </Modal>
    </div>
  );
}
