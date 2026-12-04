import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';

// Money moving between two cashboxes. The backend moves it in one currency only: both boxes must
// hold the same currency and no rate is accepted, so the form offers only matching pairs and says
// so when the two sides disagree.
export default function NewTransferForm({ onSaved }) {
  const { t, lang } = useLanguage();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);

  const [boxes, setBoxes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await api.get('/cashboxes');
        if (!alive) return;
        const list = (res.data || []).filter((b) => b.isActive !== false);
        setBoxes(list);
        if (list.length) setFromId(list[0].id);
        const second = list.find((b, i) => i > 0 && b.currency === list[0].currency && b.id !== list[0].id);
        if (second) setToId(second.id);
      } catch (err) {
        if (alive) setLoadError(errorText(err, lang));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [lang]);

  const from = useMemo(() => boxes.find((b) => b.id === fromId) || null, [boxes, fromId]);
  const to = useMemo(() => boxes.find((b) => b.id === toId) || null, [boxes, toId]);
  const targets = useMemo(
    () => boxes.filter((b) => b.id !== fromId && (!from || b.currency === from.currency)),
    [boxes, fromId, from],
  );

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const errs = {};
    if (!fromId) errs.from = L('chooseFrom', 'Choose the cashbox the money leaves.');
    if (!toId) errs.to = L('chooseTo', 'Choose the cashbox the money goes to.');
    if (fromId && toId && fromId === toId) errs.to = L('sameCashbox', 'The two cashboxes must be different.');
    if (from && to && from.currency !== to.currency) errs.to = L('currencyMismatch', 'A transfer moves one currency: both cashboxes must hold the same one.');
    if (!(Number(amount) > 0)) errs.amount = L('amountPositive', 'Enter an amount greater than zero.');
    if (from && Number(amount) > Number(from.balance)) errs.amount = L('notEnoughCash', 'The cashbox does not hold that much.');
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      const res = await api.post('/cashboxes/transfer', {
        fromCashboxId: fromId,
        toCashboxId: toId,
        amount: Number(amount),
        description,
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
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('fromCashbox', 'From')}</label>
          <select
            value={fromId}
            onChange={(e) => {
              const next = e.target.value;
              setFromId(next);
              const stillValid = boxes.find((b) => b.id === toId && b.id !== next && (!boxes.find((x) => x.id === next) || b.currency === boxes.find((x) => x.id === next).currency));
              if (!stillValid) {
                const candidate = boxes.find((b) => b.id !== next && boxes.find((x) => x.id === next) && b.currency === boxes.find((x) => x.id === next).currency);
                setToId(candidate ? candidate.id : '');
              }
            }}
            className={`input-field ${fieldErrors.from ? 'border-red-400' : ''}`}
          >
            {boxes.map((b) => (
              <option key={b.id} value={b.id}>{b.name} ({b.currency}) · {fmtAmount(b.balance)}</option>
            ))}
          </select>
          {fieldErrors.from && <p className="mt-1 text-xs text-red-600">{fieldErrors.from}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('toCashbox', 'To')}</label>
          <select value={toId} onChange={(e) => setToId(e.target.value)} className={`input-field ${fieldErrors.to ? 'border-red-400' : ''}`}>
            <option value="">{L('chooseCashboxShort', 'Choose a cashbox')}</option>
            {targets.map((b) => (
              <option key={b.id} value={b.id}>{b.name} ({b.currency}) · {fmtAmount(b.balance)}</option>
            ))}
          </select>
          {fieldErrors.to
            ? <p className="mt-1 text-xs text-red-600">{fieldErrors.to}</p>
            : <p className="mt-1 text-xs text-gray-500">{L('sameCurrencyOnly', 'Only cashboxes of the same currency are listed: a transfer moves one currency.')}</p>}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          {from ? `${L('amount', 'Amount')} ${from.currency}` : L('amount', 'Amount')}
        </label>
        <input type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className={`input-field ${fieldErrors.amount ? 'border-red-400' : ''}`} placeholder="0" />
        {fieldErrors.amount
          ? <p className="mt-1 text-xs text-red-600">{fieldErrors.amount}</p>
          : from ? <p className="mt-1 text-xs text-gray-500">{L('available', 'Available')}: {fmtAmount(from.balance)} {from.currency}</p> : null}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('description', 'Description')}</label>
        <input value={description} onChange={(e) => setDescription(e.target.value)} className="input-field" placeholder={L('transferDescriptionPlaceholder', 'Moving cash to the safe…')} />
      </div>

      {formError && <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{formError}</div>}

      <div className="flex justify-end gap-2 pt-1">
        <button type="submit" disabled={saving} className="btn-primary px-4 py-2 text-sm flex items-center gap-1.5 disabled:opacity-60">
          {saving && <Loader2 size={14} className="animate-spin" />} {L('saveTransfer', 'Save transfer')}
        </button>
      </div>
    </form>
  );
}
