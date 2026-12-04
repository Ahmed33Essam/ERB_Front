import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';

// A collection is money the customer pays us. It goes into a cashbox in that cashbox's currency;
// when the customer's debt is in the other currency the rate is asked for and stored on the
// receipt, so nothing is converted silently.
const today = () => new Date().toISOString().slice(0, 10);

export default function NewCollectionForm({ customerId: presetCustomer = '', onSaved }) {
  const { t, lang } = useLanguage();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);

  const [customers, setCustomers] = useState([]);
  const [cashboxes, setCashboxes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [customerId, setCustomerId] = useState(presetCustomer);
  const [cashboxId, setCashboxId] = useState('');
  const [amount, setAmount] = useState('');
  const [debtCurrency, setDebtCurrency] = useState('USD');
  const [rate, setRate] = useState('');
  const [applyMode, setApplyMode] = useState('CUSTOMER_BALANCE');
  const [invoices, setInvoices] = useState([]);
  const [allocations, setAllocations] = useState({});
  const [date, setDate] = useState(today());
  const [notes, setNotes] = useState('');

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [c, b] = await Promise.all([api.get('/customers'), api.get('/cashboxes')]);
        if (!alive) return;
        setCustomers(c.data || []);
        setCashboxes(b.data || []);
      } catch (err) {
        if (alive) setLoadError(errorText(err, lang));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [lang]);

  const customer = useMemo(() => customers.find((c) => c.id === customerId) || null, [customers, customerId]);
  const box = useMemo(() => cashboxes.find((b) => b.id === cashboxId) || null, [cashboxes, cashboxId]);

  // The debt is in whichever currency the customer actually owes.
  useEffect(() => {
    if (!customer) return;
    const owesUsd = Number(customer.balanceUsd) > 0;
    const owesKz = Number(customer.balanceKz) > 0;
    if (owesUsd && !owesKz) setDebtCurrency('USD');
    else if (owesKz && !owesUsd) setDebtCurrency('Kz');
  }, [customer]);

  // Invoices the customer still owes on, for paying specific ones.
  useEffect(() => {
    let alive = true;
    setInvoices([]);
    setAllocations({});
    if (!customerId) return undefined;
    (async () => {
      try {
        const res = await api.get(`/invoices?customerId=${customerId}`);
        if (!alive) return;
        const open = (res.data || []).filter((inv) => Number(inv.open?.usd) > 0 || Number(inv.open?.kz) > 0);
        setInvoices(open);
      } catch { /* the list simply stays empty */ }
    })();
    return () => { alive = false; };
  }, [customerId]);

  const needsRate = !!box && debtCurrency !== box.currency;
  const settledPreview = (() => {
    const paid = Number(amount) || 0;
    if (!box) return null;
    if (box.currency === debtCurrency) return paid;
    const r = Number(rate) || 0;
    if (!r) return null;
    // Kz per USD: a USD debt paid in Kz divides, a Kz debt paid in USD multiplies.
    return debtCurrency === 'Kz' ? paid * r : paid / r;
  })();

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const errs = {};
    if (!customerId) errs.customer = L('chooseCustomer', 'Choose the customer who is paying.');
    if (!cashboxId) errs.cashbox = L('chooseCashbox', 'Choose the cashbox that receives the money.');
    if (!(Number(amount) > 0)) errs.amount = L('amountPositive', 'Enter an amount greater than zero.');
    if (needsRate && !(Number(rate) > 0)) errs.rate = L('rateRequired', 'Enter the exchange rate (Kz per USD).');
    const rows = applyMode === 'SPECIFIC_INVOICES'
      ? invoices
        .map((inv) => ({ invoiceId: inv.id, amount: Number(allocations[inv.id]) || 0 }))
        .filter((a) => a.amount > 0)
      : [];
    if (applyMode === 'SPECIFIC_INVOICES' && rows.length === 0) {
      errs.allocations = L('allocationsRequired', 'Enter how much goes to at least one invoice.');
    }
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      const res = await api.post('/collections', {
        customerId,
        cashboxId,
        amount: Number(amount),
        debtCurrency,
        exchangeRate: needsRate ? Number(rate) : undefined,
        applyMode,
        allocations: applyMode === 'SPECIFIC_INVOICES' ? rows : [],
        date,
        notes,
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
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('customer', 'Customer')}</label>
          <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className={`input-field ${fieldErrors.customer ? 'border-red-400' : ''}`}>
            <option value="">{L('chooseCustomerShort', 'Choose a customer')}</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>{c.name}{c.code ? ` (${c.code})` : ''}</option>
            ))}
          </select>
          {fieldErrors.customer && <p className="mt-1 text-xs text-red-600">{fieldErrors.customer}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('date', 'Date')}</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-field" />
        </div>
      </div>

      {customer && (
        <div className="px-3 py-2 text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-lg">
          {L('owes', 'Owes')}: <span className="font-medium tabular-nums">USD {fmtAmount(customer.balanceUsd)}</span>
          <span className="text-gray-400 mx-2">·</span>
          <span className="font-medium tabular-nums">Kz {fmtAmount(customer.balanceKz)}</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('paidInto', 'Paid into cashbox')}</label>
          <select value={cashboxId} onChange={(e) => setCashboxId(e.target.value)} className={`input-field ${fieldErrors.cashbox ? 'border-red-400' : ''}`}>
            <option value="">{L('chooseCashboxShort', 'Choose a cashbox')}</option>
            {cashboxes.map((b) => (
              <option key={b.id} value={b.id}>{b.name} ({b.currency})</option>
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
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('debtCurrency', 'Debt paid')}</label>
          <select value={debtCurrency} onChange={(e) => setDebtCurrency(e.target.value)} className="input-field">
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

      {settledPreview !== null && (
        <p className="text-sm text-gray-600">
          {L('settles', 'Settles')}: <span className="font-semibold tabular-nums">{fmtAmount(settledPreview)} {debtCurrency}</span>
        </p>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('applyTo', 'Apply to')}</label>
        <select value={applyMode} onChange={(e) => setApplyMode(e.target.value)} className="input-field">
          <option value="CUSTOMER_BALANCE">{L('oldestFirst', 'The balance, oldest debt first')}</option>
          <option value="SPECIFIC_INVOICES">{L('specificInvoices', 'Specific invoices')}</option>
        </select>
        <p className="mt-1 text-xs text-gray-500">
          {applyMode === 'CUSTOMER_BALANCE'
            ? L('balanceHint', 'Lowers what the customer owes and settles the oldest open invoices first.')
            : L('invoicesHint', 'Pays the invoices you choose, and each one shows the payment.')}
        </p>
      </div>

      {applyMode === 'SPECIFIC_INVOICES' && (
        <div className="border border-gray-200 rounded-lg divide-y divide-gray-100">
          {fieldErrors.allocations && <p className="px-3 py-2 text-xs text-red-600">{fieldErrors.allocations}</p>}
          {invoices.length === 0 ? (
            <p className="px-3 py-3 text-sm text-gray-400">{L('noOpenInvoices', 'This customer has no invoice still open')}</p>
          ) : invoices.map((inv) => (
            <div key={inv.id} className="flex items-center gap-3 px-3 py-2">
              <div className="flex-1 text-sm text-gray-700">
                <span className="font-medium">{inv.number}</span>
                <span className="text-gray-400 ml-2">{String(inv.date).slice(0, 10)}</span>
                <span className="text-gray-500 ml-2 tabular-nums">
                  {L('open', 'open')} USD {fmtAmount(inv.open?.usd)} · Kz {fmtAmount(inv.open?.kz)}
                </span>
              </div>
              <div className="w-32">
                <input
                  type="number" min="0" step="0.01" value={allocations[inv.id] || ''}
                  onChange={(e) => setAllocations((prev) => ({ ...prev, [inv.id]: e.target.value }))}
                  className="input-field" placeholder={debtCurrency}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('notes', 'Notes')}</label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="input-field" />
      </div>

      {formError && <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{formError}</div>}

      <div className="flex justify-end gap-2 pt-1">
        <button type="submit" disabled={saving} className="btn-primary px-4 py-2 text-sm flex items-center gap-1.5 disabled:opacity-60">
          {saving && <Loader2 size={14} className="animate-spin" />} {L('saveCollection', 'Save collection')}
        </button>
      </div>
    </form>
  );
}
