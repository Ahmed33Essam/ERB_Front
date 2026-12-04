import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';

// A return against an invoice. The invoice decides what can come back: each line shows what is
// still returnable, the price comes from the invoice itself, and the refund is paid out of a
// cashbox. Damaged goods go into the damaged bucket and pay the customer nothing.
const today = () => new Date().toISOString().slice(0, 10);

export default function NewReturnForm({ onSaved }) {
  const { t, lang } = useLanguage();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);

  const [invoices, setInvoices] = useState([]);
  const [cashboxes, setCashboxes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [invoiceId, setInvoiceId] = useState('');
  const [invoice, setInvoice] = useState(null);
  const [lines, setLines] = useState([]);
  const [reason, setReason] = useState('');
  const [date, setDate] = useState(today());
  const [refundBoxId, setRefundBoxId] = useState('');
  const [refundAmount, setRefundAmount] = useState('');

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [inv, boxes] = await Promise.all([api.get('/invoices'), api.get('/cashboxes')]);
        if (!alive) return;
        setInvoices((inv.data || []).filter((i) => i.rawStatus !== 'CANCELLED'));
        setCashboxes(boxes.data || []);
      } catch (err) {
        if (alive) setLoadError(errorText(err, lang));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [lang]);

  // Picking the invoice loads its lines and what is still returnable on each.
  useEffect(() => {
    let alive = true;
    setInvoice(null);
    setLines([]);
    setRefundAmount('');
    if (!invoiceId) return undefined;
    (async () => {
      try {
        const res = await api.get(`/invoices/${invoiceId}`);
        if (!alive) return;
        const data = res.data || null;
        setInvoice(data);
        setLines((data?.items || []).map((it) => ({
          productId: it.productId,
          name: it.name,
          sku: it.sku,
          currency: it.currency,
          returnableQty: Number(it.returnableQty || 0),
          unitPrice: Number(it.quantity) > 0 ? Number(it.lineTotal) / Number(it.quantity) : 0,
          quantity: '',
          stockBucket: 'AVAILABLE',
        })));
      } catch (err) {
        if (alive) setFormError(errorText(err, lang));
      }
    })();
    return () => { alive = false; };
  }, [invoiceId, lang]);

  const box = useMemo(() => cashboxes.find((b) => b.id === refundBoxId) || null, [cashboxes, refundBoxId]);

  const totals = useMemo(() => {
    const out = { usd: 0, kz: 0 };
    lines.forEach((l) => {
      const qty = Number(l.quantity) || 0;
      if (qty <= 0) return;
      const amount = l.stockBucket === 'DAMAGED' ? 0 : qty * l.unitPrice;
      const key = l.currency === 'USD' ? 'usd' : 'kz';
      out[key] += amount;
    });
    return out;
  }, [lines]);

  const setLine = (i, patch) => setLines((prev) => prev.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const errs = {};
    if (!invoiceId) errs.invoice = L('chooseInvoice', 'Choose the invoice being returned.');
    const chosen = lines
      .map((l) => ({ productId: l.productId, quantity: Number(l.quantity) || 0, stockBucket: l.stockBucket, returnableQty: l.returnableQty }))
      .filter((l) => l.quantity > 0);
    if (chosen.length === 0) errs.items = L('chooseAtLeastOneLine', 'Enter how many of at least one item come back.');
    if (chosen.some((l) => l.quantity > l.returnableQty)) errs.items = L('tooManyReturned', 'A line cannot return more than is still returnable.');
    if (refundAmount !== '' && !(Number(refundAmount) > 0)) errs.refund = L('refundPositive', 'The refund must be greater than zero, or left empty.');
    if (refundAmount !== '' && !refundBoxId) errs.refund = L('chooseRefundCashbox', 'Choose the cashbox the refund is paid from.');
    if (refundBoxId && !(Number(refundAmount) > 0)) errs.refund = L('refundAmountRequired', 'Enter the amount to pay out of the cashbox.');
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      const body = {
        invoiceId,
        items: chosen.map((l) => ({ productId: l.productId, quantity: l.quantity, stockBucket: l.stockBucket })),
        reason,
        date,
      };
      if (refundBoxId && Number(refundAmount) > 0) {
        body.refunds = [{ cashboxId: refundBoxId, amount: Number(refundAmount) }];
      }
      const res = await api.post('/returns', body);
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
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('invoice', 'Invoice')}</label>
          <select value={invoiceId} onChange={(e) => setInvoiceId(e.target.value)} className={`input-field ${fieldErrors.invoice ? 'border-red-400' : ''}`}>
            <option value="">{L('chooseInvoiceShort', 'Choose an invoice')}</option>
            {invoices.map((i) => (
              <option key={i.id} value={i.id}>{i.number} · {i.customer || L('walkIn', 'Walk-in')} · {fmtAmount(i.total?.usd)} USD / {fmtAmount(i.total?.kz)} Kz</option>
            ))}
          </select>
          {fieldErrors.invoice && <p className="mt-1 text-xs text-red-600">{fieldErrors.invoice}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('date', 'Date')}</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-field" />
        </div>
      </div>

      {invoice && (
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-sm font-medium text-gray-700">{L('itemsComingBack', 'What comes back')}</label>
            <span className="text-xs text-gray-500">{invoice.number} · {invoice.customer || L('walkIn', 'Walk-in')}</span>
          </div>
          {fieldErrors.items && <p className="mb-1 text-xs text-red-600">{fieldErrors.items}</p>}
          <div className="border border-gray-200 rounded-lg divide-y divide-gray-100">
            {lines.length === 0 ? (
              <p className="px-3 py-3 text-sm text-gray-400">{L('noLines', 'This invoice has no lines')}</p>
            ) : lines.map((l, i) => (
              <div key={l.productId} className="flex items-end gap-2 px-3 py-2">
                <div className="flex-1 text-sm text-gray-700">
                  <div className="font-medium">{l.name}</div>
                  <div className="text-xs text-gray-500">
                    {l.sku} · {L('returnable', 'returnable')} {fmtAmount(l.returnableQty)} · {fmtAmount(l.unitPrice)} {l.currency}
                  </div>
                </div>
                <div className="w-20">
                  <input
                    type="number" min="0" max={l.returnableQty} step="1" value={l.quantity}
                    onChange={(e) => setLine(i, { quantity: e.target.value })}
                    className="input-field" placeholder="0"
                  />
                </div>
                <div className="w-32">
                  <select value={l.stockBucket} onChange={(e) => setLine(i, { stockBucket: e.target.value })} className="input-field">
                    <option value="AVAILABLE">{L('backOnShelf', 'Back on shelf')}</option>
                    <option value="DAMAGED">{L('damaged', 'Damaged (no money back)')}</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 text-sm text-gray-700">
            {L('returnTotal', 'Return total')}: <span className="font-semibold">USD {fmtAmount(totals.usd)}</span>
            <span className="text-gray-400 mx-2">·</span>
            <span className="font-semibold">Kz {fmtAmount(totals.kz)}</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('refundFrom', 'Refund from cashbox')}</label>
          <select value={refundBoxId} onChange={(e) => setRefundBoxId(e.target.value)} className={`input-field ${fieldErrors.refund ? 'border-red-400' : ''}`}>
            <option value="">{L('noRefund', 'No money back (credit only)')}</option>
            {cashboxes.map((b) => (
              <option key={b.id} value={b.id}>{b.name} ({b.currency})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            {box ? `${L('refundAmount', 'Refund amount')} ${box.currency}` : L('refundAmount', 'Refund amount')}
          </label>
          <input type="number" min="0" step="0.01" value={refundAmount} onChange={(e) => setRefundAmount(e.target.value)} className={`input-field ${fieldErrors.refund ? 'border-red-400' : ''}`} placeholder="0" />
          {fieldErrors.refund
            ? <p className="mt-1 text-xs text-red-600">{fieldErrors.refund}</p>
            : <p className="mt-1 text-xs text-gray-500">{L('refundHint', 'Whatever is not refunded comes off the customer\'s debt.')}</p>}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('reason', 'Reason')}</label>
        <input value={reason} onChange={(e) => setReason(e.target.value)} className="input-field" placeholder={L('returnReasonPlaceholder', 'Wrong item, damaged on delivery…')} />
      </div>

      {formError && <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{formError}</div>}

      <div className="flex justify-end gap-2 pt-1">
        <button type="submit" disabled={saving} className="btn-primary px-4 py-2 text-sm flex items-center gap-1.5 disabled:opacity-60">
          {saving && <Loader2 size={14} className="animate-spin" />} {L('saveReturn', 'Save return')}
        </button>
      </div>
    </form>
  );
}
