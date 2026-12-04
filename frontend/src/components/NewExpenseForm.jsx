import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';

// POST /api/expenses takes the amount in the cashbox's own currency; nothing is converted.
const today = () => new Date().toISOString().slice(0, 10);

export default function NewExpenseForm({ onSaved }) {
  const { t, lang } = useLanguage();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);

  const [cashboxes, setCashboxes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [cashboxId, setCashboxId] = useState('');
  const [category, setCategory] = useState('OTHER');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(today());
  const [description, setDescription] = useState('');

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [b, c] = await Promise.all([api.get('/cashboxes'), api.get('/expenses/categories')]);
        if (!alive) return;
        setCashboxes(b.data || []);
        setCategories((c.data || []).map((x) => (typeof x === 'string' ? x : x.code)).filter(Boolean));
      } catch (err) {
        if (alive) setFormError(errorText(err, lang));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [lang]);

  // An error belongs to the value that caused it, so editing that field clears it at once.
  const clearError = (key) => setFieldErrors((prev) => {
    if (!prev[key]) return prev;
    const next = { ...prev };
    delete next[key];
    return next;
  });

  const box = useMemo(() => cashboxes.find((b) => b.id === cashboxId) || null, [cashboxes, cashboxId]);

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const errs = {};
    if (!box) errs.cashbox = L('chooseCashbox', 'Choose the cashbox the money leaves.');
    if (!(Number(amount) > 0)) errs.amount = L('amountTooLow', 'Enter an amount greater than zero.');
    if (!description.trim()) errs.description = L('descriptionNeeded', 'Say what the expense was for.');
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      await api.post('/expenses', {
        cashboxId: box.id,
        currency: box.currency === 'Kz' ? 'Kz' : 'USD',
        amount: Number(amount),
        category,
        date,
        description: description.trim(),
      });
      onSaved();
    } catch (err) {
      setFormError(errorText(err, lang));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 flex items-center justify-center gap-2 text-sm text-gray-500"><Loader2 size={16} className="animate-spin" /> {L('loading', 'Loading…')}</div>;
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('category', 'Category')}</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field">
            {(categories.length ? categories : ['OTHER']).map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('date', 'Date')}</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-field" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('cashbox', 'Cashbox')}</label>
          <select value={cashboxId} onChange={(e) => { setCashboxId(e.target.value); clearError('cashbox'); }} className={`input-field ${fieldErrors.cashbox ? 'border-red-400' : ''}`}>
            <option value="">{L('chooseCashboxShort', 'Choose a cashbox')}</option>
            {cashboxes.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.currency})</option>)}
          </select>
          {fieldErrors.cashbox && <p className="mt-1 text-xs text-red-600">{fieldErrors.cashbox}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            {box ? `${L('amount', 'Amount')} ${box.currency}` : L('amount', 'Amount')}
          </label>
          <input type="number" min="0" step="0.01" value={amount} onChange={(e) => { setAmount(e.target.value); clearError('amount'); }} className={`input-field ${fieldErrors.amount ? 'border-red-400' : ''}`} placeholder="0.00" />
          {fieldErrors.amount
            ? <p className="mt-1 text-xs text-red-600">{fieldErrors.amount}</p>
            : box && <p className="mt-1 text-xs text-gray-500">{L('cashboxBalance', 'Balance')}: {fmtAmount(box.balance)} {box.currency}</p>}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('description', 'Description')}</label>
        <input type="text" value={description} onChange={(e) => { setDescription(e.target.value); clearError('description'); }} className={`input-field ${fieldErrors.description ? 'border-red-400' : ''}`} placeholder={L('description', 'Description')} />
        {fieldErrors.description && <p className="mt-1 text-xs text-red-600">{fieldErrors.description}</p>}
      </div>

      {formError && <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{formError}</div>}

      <div className="flex justify-end pt-1">
        <button type="submit" disabled={saving} className="btn-primary px-4 py-2 text-sm flex items-center gap-1.5 disabled:opacity-60">
          {saving && <Loader2 size={14} className="animate-spin" />} {L('saveExpense', 'Save expense')}
        </button>
      </div>
    </form>
  );
}
