import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';

// Money we pay a supplier. The cashbox decides what leaves; when the debt is in the other currency
// the rate is asked for and both amounts are shown, so nothing is converted silently.
const today = () => new Date().toISOString().slice(0, 10);

export default function NewSupplierPaymentForm({ onSaved }) {
  const { t, lang } = useLanguage();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);

  const [suppliers, setSuppliers] = useState([]);
  const [cashboxes, setCashboxes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [supplierId, setSupplierId] = useState('');
  const [cashboxId, setCashboxId] = useState('');
  const [amount, setAmount] = useState('');
  const [settleCurrency, setSettleCurrency] = useState('USD');
  const [rate, setRate] = useState('');
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(today());

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [s, b] = await Promise.all([api.get('/suppliers'), api.get('/cashboxes')]);
        if (!alive) return;
        setSuppliers(s.data || []);
        setCashboxes(b.data || []);
      } catch (err) {
        if (alive) setLoadError(errorText(err, lang));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [lang]);

  const supplier = useMemo(() => suppliers.find((s) => s.id === supplierId) || null, [suppliers, supplierId]);
  const box = useMemo(() => cashboxes.find((b) => b.id === cashboxId) || null, [cashboxes, cashboxId]);

  useEffect(() => {
    if (!supplier) return;
    const owesUsd = Number(supplier.balanceUsd) > 0;
    const owesKz = Number(supplier.balanceKz) > 0;
    if (owesUsd && !owesKz) setSettleCurrency('USD');
    else if (owesKz && !owesUsd) setSettleCurrency('Kz');
  }, [supplier]);

  const needsRate = !!box && settleCurrency !== box.currency;
  const settles = (() => {
    const paid = Number(amount) || 0;
    if (!box) return null;
    if (box.currency === settleCurrency) return paid;
    const r = Number(rate) || 0;
    if (!r) return null;
    return settleCurrency === 'Kz' ? paid * r : paid / r;
  })();

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const errs = {};
    if (!supplierId) errs.supplier = L('chooseSupplier', 'Choose the supplier.');
    if (!cashboxId) errs.cashbox = L('chooseCashbox', 'Choose the cashbox the money leaves.');
    if (!(Number(amount) > 0)) errs.amount = L('amountPositive', 'Enter an amount greater than zero.');
    if (needsRate && !(Number(rate) > 0)) errs.rate = L('rateRequired', 'Enter the exchange rate (Kz per USD).');
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      const res = await api.post('/supplier-payments', {
        supplierId,
        cashboxId,
        amount: Number(amount),
        settleCurrency,
        rate: needsRate ? Number(rate) : undefined,
        reference,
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
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('supplier', 'Supplier')}</label>
          <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} className={`input-field ${fieldErrors.supplier ? 'border-red-400' : ''}`}>
            <option value="">{L('chooseSupplierShort', 'Choose a supplier')}</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>{s.name}{s.code ? ` (${s.code})` : ''}</option>
            ))}
          </select>
          {fieldErrors.supplier && <p className="mt-1 text-xs text-red-600">{fieldErrors.supplier}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('date', 'Date')}</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-field" />
        </div>
      </div>

      {supplier && (
        <div className="px-3 py-2 text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-lg">
          {L('weOwe', 'We owe')}: <span className="font-medium tabular-nums">USD {fmtAmount(supplier.balanceUsd)}</span>
          <span className="text-gray-400 mx-2">·</span>
          <span className="font-medium tabular-nums">Kz {fmtAmount(supplier.balanceKz)}</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('paidFrom', 'Paid from cashbox')}</label>
          <select value={cashboxId} onChange={(e) => setCashboxId(e.target.value)} className={`input-field ${fieldErrors.cashbox ? 'border-red-400' : ''}`}>
            <option value="">{L('chooseCashboxShort', 'Choose a cashbox')}</option>
            {cashboxes.map((b) => (
              <option key={b.id} value={b.id}>{b.name} ({b.currency}) · {fmtAmount(b.balance)}</option>
            ))}
          </select>
          {fieldErrors.cashbox && <p className="mt-1 text-xs text-red-600">{fieldErrors.cashbox}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            {box ? `${L('amount', 'Amount')} ${box.currency}` : L('amount', 'Amount')}
          </label>
          <input type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className={`input-field ${fieldErrors.amount ? 'border-red-400' : ''}`} placeholder="0" />
          {fieldErrors.amount && <p className="mt-1 text-xs text-red-600">{fieldErrors.amount}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('debtPaid', 'Debt paid')}</label>
          <select value={settleCurrency} onChange={(e) => setSettleCurrency(e.target.value)} className="input-field">
            <option value="USD">USD</option>
            <option value="Kz">Kz</option>
          </select>
        </div>
        {needsRate ? (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('rate', 'Rate (Kz per USD)')}</label>
            <input type="number" min="0" step="0.000001" value={rate} onChange={(e) => setRate(e.target.value)} className={`input-field ${fieldErrors.rate ? 'border-red-400' : ''}`} placeholder="0" />
            {fieldErrors.rate ? <p className="mt-1 text-xs text-red-600">{fieldErrors.rate}</p> : null}
          </div>
        ) : <div />}
      </div>

      {settles !== null && (
        <p className="text-sm text-gray-600">
          {L('settles', 'Settles')}: <span className="font-semibold tabular-nums">{fmtAmount(settles)} {settleCurrency}</span>
        </p>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('reference', 'Reference')}</label>
          <input value={reference} onChange={(e) => setReference(e.target.value)} className="input-field" placeholder={L('referencePlaceholder', 'Transfer slip, cheque number…')} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('notes', 'Notes')}</label>
          <input value={notes} onChange={(e) => setNotes(e.target.value)} className="input-field" />
        </div>
      </div>

      {formError && <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{formError}</div>}

      <div className="flex justify-end gap-2 pt-1">
        <button type="submit" disabled={saving} className="btn-primary px-4 py-2 text-sm flex items-center gap-1.5 disabled:opacity-60">
          {saving && <Loader2 size={14} className="animate-spin" />} {L('savePayment', 'Save payment')}
        </button>
      </div>
    </form>
  );
}
