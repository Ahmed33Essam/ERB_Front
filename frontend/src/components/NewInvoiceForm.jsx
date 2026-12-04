import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, Loader2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';

// The invoice form posts to POST /api/invoices. Every price stays in the currency of the
// product, so USD and Kz totals are shown side by side and never added together.
const today = () => new Date().toISOString().slice(0, 10);

const priceFor = (product, type) => {
  const key = String(type || 'CASH').toLowerCase();
  const prices = product.prices || {};
  const v = prices[key];
  return Number(v !== undefined && v !== null ? v : product.price || 0);
};

export default function NewInvoiceForm({ onSaved }) {
  const { t, lang } = useLanguage();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [customerId, setCustomerId] = useState('');
  const [type, setType] = useState('CASH');
  const [date, setDate] = useState(today());
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [cashboxes, setCashboxes] = useState([]);
  const [payCashboxId, setPayCashboxId] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [lines, setLines] = useState([{ productId: '', quantity: '1', unitPrice: '' }]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [c, p, b] = await Promise.all([api.get('/customers'), api.get('/products'), api.get('/cashboxes')]);
        if (!alive) return;
        setCustomers(c.data || []);
        setProducts(p.data || []);
        setCashboxes(b.data || []);
      } catch (err) {
        if (alive) setLoadError(errorText(err, lang));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [lang]);

  const productById = useMemo(() => {
    const map = {};
    products.forEach((p) => { map[p.id] = p; });
    return map;
  }, [products]);

  const cashboxById = useMemo(() => {
    const map = {};
    cashboxes.forEach((b) => { map[b.id] = b; });
    return map;
  }, [cashboxes]);

  const setLine = (index, patch) => {
    setLines((prev) => prev.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  };

  const pickProduct = (index, productId) => {
    const p = productById[productId];
    setLine(index, {
      productId,
      unitPrice: p ? String(priceFor(p, type)) : '',
    });
  };

  // Totals per currency, kept apart: a Kz line never lands in the USD figure.
  const totals = useMemo(() => {
    const out = { USD: 0, Kz: 0 };
    lines.forEach((l) => {
      const p = productById[l.productId];
      if (!p) return;
      const qty = Number(l.quantity) || 0;
      const price = Number(l.unitPrice) || 0;
      out[p.currency === 'Kz' ? 'Kz' : 'USD'] += qty * price;
    });
    return out;
  }, [lines, productById]);

  // A cash sale is paid in full in the cashbox currency; a credit sale can take a part now.
  useEffect(() => {
    if (type !== 'CASH') return;
    const box = cashboxById[payCashboxId];
    if (!box) return;
    const due = totals[box.currency === 'Kz' ? 'Kz' : 'USD'];
    if (due > 0) setPayAmount(String(due));
  }, [type, payCashboxId, totals, cashboxById]);

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const errs = {};
    const usable = lines.filter((l) => l.productId);
    if (usable.length === 0) errs.items = L('invoiceNeedsItem', 'Add at least one product line.');
    usable.forEach((l, i) => {
      if (!(Number(l.quantity) > 0)) errs[`qty${i}`] = L('quantityTooLow', 'Quantity must be more than zero.');
    });
    if (type === 'CREDIT' && dueDate && date && dueDate < date) errs.dueDate = L('dueBeforeDate', 'The due date cannot be before the invoice date.');

    const box = cashboxById[payCashboxId];
    const paid = Number(payAmount) || 0;
    const boxCurrency = box ? (box.currency === 'Kz' ? 'Kz' : 'USD') : null;
    const dueInBox = boxCurrency ? totals[boxCurrency] : 0;
    let amountReceived;
    let payments = [];
    if (type === 'CASH') {
      if (!box) errs.pay = L('chooseCashbox', 'Choose the cashbox that receives the money.');
      else if (!(paid > 0)) errs.pay = L('enterReceived', 'Enter the amount received.');
      else if (dueInBox <= 0) errs.pay = L('wrongCashboxCurrency', `This invoice has nothing to pay in ${boxCurrency}.`);
      else if (paid < dueInBox) errs.pay = L('shortPayment', `A cash sale must receive at least ${fmtAmount(dueInBox)} ${boxCurrency}.`);
      else {
        amountReceived = boxCurrency === 'Kz' ? { usd: 0, kz: paid } : { usd: paid, kz: 0 };
        payments = [{ cashboxId: box.id }];
      }
    } else if (box && paid > 0) {
      if (dueInBox <= 0) errs.pay = L('wrongCashboxCurrency', `This invoice has nothing to pay in ${boxCurrency}.`);
      else if (paid > dueInBox) errs.pay = L('overPayment', `The payment is more than the ${boxCurrency} total.`);
      else payments = [{ cashboxId: box.id, amount: paid, currency: boxCurrency }];
    }

    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    const body = {
      customerId: customerId || undefined,
      isWalkIn: !customerId,
      type,
      date,
      notes: notes.trim(),
      items: usable.map((l) => {
        const p = productById[l.productId];
        return {
          productId: l.productId,
          quantity: Number(l.quantity),
          unitPrice: Number(l.unitPrice),
          currency: p ? p.currency : undefined,
        };
      }),
      amountReceived,
      payments,
    };
    if (type === 'CREDIT' && dueDate) body.dueDate = dueDate;

    setSaving(true);
    try {
      await api.post('/invoices', body);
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
      {loadError && <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{loadError}</div>}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('customer', 'Customer')}</label>
          <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="input-field">
            <option value="">{L('walkIn', 'Walk-in customer')}</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>{c.name}{c.code ? ` (${c.code})` : ''}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('type', 'Type')}</label>
          <select value={type} onChange={(e) => setType(e.target.value)} className="input-field">
            <option value="CASH">{L('cash', 'Cash')}</option>
            <option value="CREDIT">{L('credit', 'Credit')}</option>
            <option value="WHOLESALE">{L('wholesale', 'Wholesale')}</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('date', 'Date')}</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-field" />
        </div>
        {type === 'CREDIT' ? (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('dueDate', 'Due date')}</label>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={`input-field ${fieldErrors.dueDate ? 'border-red-400' : ''}`} />
            {fieldErrors.dueDate && <p className="mt-1 text-xs text-red-600">{fieldErrors.dueDate}</p>}
          </div>
        ) : <div />}
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-sm font-medium text-gray-700">{L('items', 'Products')}</label>
          <button type="button" onClick={() => setLines((p) => [...p, { productId: '', quantity: '1', unitPrice: '' }])} className="flex items-center gap-1 text-xs text-teal-700 hover:text-teal-800">
            <Plus size={13} /> {L('addLine', 'Add line')}
          </button>
        </div>
        {fieldErrors.items && <p className="mb-1 text-xs text-red-600">{fieldErrors.items}</p>}
        <div className="space-y-2">
          {lines.map((line, i) => {
            const p = productById[line.productId];
            const qty = Number(line.quantity) || 0;
            const price = Number(line.unitPrice) || 0;
            return (
              <div key={i} className="flex items-end gap-2">
                <div className="flex-1">
                  <select value={line.productId} onChange={(e) => pickProduct(i, e.target.value)} className="input-field">
                    <option value="">{L('chooseProduct', 'Choose a product')}</option>
                    {products.map((prod) => (
                      <option key={prod.id} value={prod.id}>{prod.name} ({prod.sku}) · {fmtAmount(prod.stock)} {L('inStock', 'in stock')}</option>
                    ))}
                  </select>
                </div>
                <div className="w-20">
                  <input type="number" min="0" step="0.001" value={line.quantity} onChange={(e) => setLine(i, { quantity: e.target.value })} className={`input-field ${fieldErrors[`qty${i}`] ? 'border-red-400' : ''}`} placeholder={L('qty', 'Qty')} />
                </div>
                <div className="w-28">
                  <input type="number" min="0" step="0.01" value={line.unitPrice} onChange={(e) => setLine(i, { unitPrice: e.target.value })} className="input-field" placeholder={L('price', 'Price')} />
                </div>
                <div className="w-28 pb-2 text-right text-sm text-gray-700 tabular-nums">
                  {p ? `${fmtAmount(qty * price)} ${p.currency}` : '—'}
                </div>
                <button type="button" onClick={() => setLines((prev) => (prev.length === 1 ? prev : prev.filter((_, idx) => idx !== i)))} className="p-2 text-gray-400 hover:text-red-600">
                  <Trash2 size={15} />
                </button>
              </div>
            );
          })}
        </div>
        <div className="mt-2 text-sm text-gray-700">
          {L('total', 'Total')}: <span className="font-semibold">USD {fmtAmount(totals.USD)}</span>
          <span className="text-gray-400 mx-2">·</span>
          <span className="font-semibold">Kz {fmtAmount(totals.Kz)}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            {type === 'CASH' ? L('paidInto', 'Paid into cashbox') : L('paidNow', 'Paid now into (optional)')}
          </label>
          <select value={payCashboxId} onChange={(e) => setPayCashboxId(e.target.value)} className={`input-field ${fieldErrors.pay ? 'border-red-400' : ''}`}>
            <option value="">{L('chooseCashboxShort', 'Choose a cashbox')}</option>
            {cashboxes.map((b) => (
              <option key={b.id} value={b.id}>{b.name} ({b.currency})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            {cashboxById[payCashboxId] ? `${L('amount', 'Amount')} ${cashboxById[payCashboxId].currency}` : L('amount', 'Amount')}
          </label>
          <input type="number" min="0" step="0.01" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} className={`input-field ${fieldErrors.pay ? 'border-red-400' : ''}`} placeholder="0" />
          {fieldErrors.pay
            ? <p className="mt-1 text-xs text-red-600">{fieldErrors.pay}</p>
            : <p className="mt-1 text-xs text-gray-500">{type === 'CASH' ? L('cashHint', 'A cash sale is paid in full; the change is worked out for you.') : L('creditHint', 'Leave empty to keep the invoice unpaid.')}</p>}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('notes', 'Notes')}</label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="input-field" />
      </div>

      {formError && <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{formError}</div>}

      <div className="flex justify-end gap-2 pt-1">
        <button type="submit" disabled={saving} className="btn-primary px-4 py-2 text-sm flex items-center gap-1.5 disabled:opacity-60">
          {saving && <Loader2 size={14} className="animate-spin" />} {L('saveInvoice', 'Save invoice')}
        </button>
      </div>
    </form>
  );
}
