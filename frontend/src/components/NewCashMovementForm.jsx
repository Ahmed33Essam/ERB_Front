import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';

// A manual cash correction: counted cash that does not match the ledger, a bank charge, a
// rounding fix. The reason is required by the backend, because this movement has no document
// behind it. Money in and money out are the same form with the direction flipped.
const today = () => new Date().toISOString().slice(0, 10);

export default function NewCashMovementForm({ onSaved }) {
  const { t, lang } = useLanguage();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);

  const [boxes, setBoxes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [cashboxId, setCashboxId] = useState('');
  const [direction, setDirection] = useState('IN');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(today());

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await api.get('/cashboxes');
        if (!alive) return;
        const list = (res.data || []).filter((b) => b.isActive !== false);
        setBoxes(list);
        if (list.length) setCashboxId(list[0].id);
      } catch (err) {
        if (alive) setLoadError(errorText(err, lang));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [lang]);

  const box = useMemo(() => boxes.find((b) => b.id === cashboxId) || null, [boxes, cashboxId]);

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const errs = {};
    if (!cashboxId) errs.cashbox = L('chooseCashbox', 'Choose the cashbox.');
    if (!(Number(amount) > 0)) errs.amount = L('amountPositive', 'Enter an amount greater than zero.');
    if (reason.trim().length < 3) errs.reason = L('reasonRequired', 'Say why the cash is being corrected.');
    if (direction === 'OUT' && box && Number(amount) > Number(box.balance)) {
      errs.amount = L('notEnoughCash', 'The cashbox does not hold that much.');
    }
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      const res = await api.post(`/cashboxes/${cashboxId}/adjustments`, {
        direction,
        amount: Number(amount),
        reason: reason.trim(),
        notes,
        date,
      });
      if (onSaved) onSaved(res);
    } catch (err) {
      setFormError(errorText(err, lang));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="py-8 flex items-center justify-center gap-2 text-sm text-gray-500"><Loader2 size={16} className="animate-spin" /> {L('loading', 'Loading…')}</div>;
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {loadError && <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{loadError}</div>}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('type', 'Type')}</label>
          <select value={direction} onChange={(e) => setDirection(e.target.value)} className="input-field">
            <option value="IN">{L('moneyIn', 'Money in (add cash)')}</option>
            <option value="OUT">{L('moneyOut', 'Money out (remove cash)')}</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('cashbox', 'Cashbox')}</label>
          <select value={cashboxId} onChange={(e) => setCashboxId(e.target.value)} className={`input-field ${fieldErrors.cashbox ? 'border-red-400' : ''}`}>
            {boxes.map((b) => (
              <option key={b.id} value={b.id}>{b.name} ({b.currency}) · {fmtAmount(b.balance)}</option>
            ))}
          </select>
          {fieldErrors.cashbox && <p className="mt-1 text-xs text-red-600">{fieldErrors.cashbox}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            {box ? `${L('amount', 'Amount')} ${box.currency}` : L('amount', 'Amount')}
          </label>
          <input type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className={`input-field ${fieldErrors.amount ? 'border-red-400' : ''}`} placeholder="0" />
          {fieldErrors.amount && <p className="mt-1 text-xs text-red-600">{fieldErrors.amount}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('date', 'Date')}</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-field" />
        </div>
      </div>

      {box && (
        <p className="text-xs text-gray-500">
          {L('currentBalance', 'Current balance')}: {fmtAmount(box.balance)} {box.currency}
          {Number(amount) > 0 ? ` → ${fmtAmount(direction === 'OUT' ? Number(box.balance) - Number(amount) : Number(box.balance) + Number(amount))} ${box.currency}` : ''}
        </p>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('reason', 'Reason')}</label>
        <input value={reason} onChange={(e) => setReason(e.target.value)} className={`input-field ${fieldErrors.reason ? 'border-red-400' : ''}`} placeholder={L('reasonPlaceholder', 'Counted cash differs, bank charge…')} />
        {fieldErrors.reason ? <p className="mt-1 text-xs text-red-600">{fieldErrors.reason}</p> : <p className="mt-1 text-xs text-gray-500">{L('reasonHint', 'Required: this is the one cash movement with no document behind it.')}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('notes', 'Notes')}</label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="input-field" />
      </div>

      {formError && <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{formError}</div>}

      <div className="flex justify-end gap-2 pt-1">
        <button type="submit" disabled={saving} className="btn-primary px-4 py-2 text-sm flex items-center gap-1.5 disabled:opacity-60">
          {saving && <Loader2 size={14} className="animate-spin" />} {L('saveMovement', 'Save movement')}
        </button>
      </div>
    </form>
  );
}
