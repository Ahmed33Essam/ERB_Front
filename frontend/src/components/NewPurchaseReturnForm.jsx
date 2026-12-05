import { useEffect, useMemo, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';

// A purchase return: goods going back to a supplier against a received purchase or container.
// The source document decides what can go back: each line shows what is still returnable and the cost
// it came in at. The return takes that amount off what we owe the supplier in the document's currency;
// anything beyond the debt becomes supplier credit. Nothing is converted.
const today = () => new Date().toISOString().slice(0, 10);

export default function NewPurchaseReturnForm({ onSaved, draftId = null, initial = null }) {
  const { t, lang } = useLanguage();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);

  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [sourceId, setSourceId] = useState(initial?.sourceId || '');
  const [source, setSource] = useState(null);
  const [lines, setLines] = useState([]);
  const [reason, setReason] = useState(initial?.reason || '');
  const [date, setDate] = useState(initial?.date ? String(initial.date).slice(0, 10) : today());
  const [saveAsDraft, setSaveAsDraft] = useState(false);
  // A draft opened for editing starts on its saved source, and its saved quantities are put back on the
  // lines once the source's returnable lines arrive.
  const initialQuantities = useRef({});
  initialQuantities.current = Object.fromEntries(((initial && initial.items) || []).map((i) => [String(i.productId), String(i.quantity)]));

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await api.get('/purchase-returns/sources?limit=200');
        if (alive) setSources(res.data || []);
      } catch (err) {
        if (alive) setLoadError(errorText(err, lang));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [lang]);

  useEffect(() => {
    let alive = true;
    setSource(null);
    setLines([]);
    if (!sourceId) return undefined;
    (async () => {
      try {
        const res = await api.get(`/purchase-returns/sources/${sourceId}`);
        if (!alive) return;
        const data = res.data || {};
        setSource(data.source || null);
        setLines((data.lines || []).map((l) => ({
          ...l,
          quantity: initialQuantities.current[String(l.productId)] || '',
        })));
      } catch (err) {
        if (alive) setFormError(errorText(err, lang));
      }
    })();
    return () => { alive = false; };
  }, [sourceId, lang]);

  const setLine = (i, patch) => setLines((prev) => prev.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));

  const total = useMemo(() => lines.reduce((s, l) => {
    const qty = Number(l.quantity) || 0;
    return s + qty * (Number(l.unitCost) || 0);
  }, 0), [lines]);

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const errs = {};
    if (!sourceId) errs.source = L('choosePurchase', 'Choose the purchase or container the goods came from.');
    const chosen = lines
      .map((l) => ({ productId: l.productId, quantity: Number(l.quantity) || 0, remaining: l.remainingQuantity }))
      .filter((l) => l.quantity > 0);
    if (chosen.length === 0) errs.items = L('chooseAtLeastOneLine', 'Enter how many of at least one item go back.');
    if (chosen.some((l) => l.quantity > l.remaining)) errs.items = L('tooManyReturned', 'A line cannot return more than is still returnable.');
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      const body = {
        sourceId,
        items: chosen.map((l) => ({ productId: l.productId, quantity: l.quantity })),
        reason: reason.trim(),
        date,
      };
      // A draft is stored apart from the real document: no stock and no supplier balance moves until it is
      // posted from the list. Editing one sends the whole draft back, which the backend only allows while
      // it is still open.
      const res = draftId
        ? await api.put(`/purchase-returns/drafts/${draftId}`, body)
        : saveAsDraft
          ? await api.post('/purchase-returns/drafts', body)
          : await api.post('/purchase-returns', body);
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
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('purchaseSource', 'Purchase or container')}</label>
          <select value={sourceId} onChange={(e) => setSourceId(e.target.value)} className={`input-field ${fieldErrors.source ? 'border-red-400' : ''}`}>
            <option value="">{L('choosePurchase', 'Choose the purchase or container')}</option>
            {sources.map((s) => (
              <option key={s.id} value={s.id}>{s.number} · {s.supplier} · {s.currency}</option>
            ))}
          </select>
          {fieldErrors.source && <p className="mt-1 text-xs text-red-600">{fieldErrors.source}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('date', 'Date')}</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-field" />
        </div>
      </div>

      {source && (
        <div className="rounded-lg bg-gray-50 border border-gray-200 px-3 py-2 text-sm text-gray-700">
          {source.number} · {source.supplier} · {L('currency', 'Currency')} {source.currency}
        </div>
      )}

      {lines.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('itemsGoingBack', 'Items going back')}</label>
          {fieldErrors.items && <p className="mb-1 text-xs text-red-600">{fieldErrors.items}</p>}
          <div className="space-y-2">
            {lines.map((l, i) => (
              <div key={l.productId} className="flex items-center gap-3">
                <div className="flex-1 text-sm text-gray-700">
                  {l.name}
                  <span className="text-gray-400"> · {l.sku}</span>
                  <span className="block text-xs text-gray-500">
                    {L('received', 'Received')} {fmtAmount(l.receivedQuantity)} · {L('returned', 'Returned')} {fmtAmount(l.returnedQuantity)} · {L('canReturn', 'can return')} {fmtAmount(l.remainingQuantity)}
                  </span>
                </div>
                <div className="w-24">
                  <input
                    type="number"
                    min="0"
                    step="0.001"
                    value={l.quantity}
                    onChange={(e) => setLine(i, { quantity: e.target.value })}
                    placeholder="0"
                    disabled={l.remainingQuantity <= 0}
                    className="input-field"
                  />
                </div>
                <div className="w-32 text-right text-sm text-gray-700 tabular-nums">
                  {fmtAmount((Number(l.quantity) || 0) * (Number(l.unitCost) || 0))} {l.currency}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 text-sm text-gray-700">
            {L('total', 'Total')}: <span className="font-semibold">{fmtAmount(total)} {source ? source.currency : ''}</span>
          </div>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('reason', 'Reason')}</label>
        <input type="text" value={reason} onChange={(e) => setReason(e.target.value)} className="input-field" placeholder={L('reason', 'Reason')} />
      </div>

      {formError && <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{formError}</div>}

      <div className="flex items-center justify-end gap-3 pt-1">
        {!draftId && (
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={saveAsDraft} onChange={(e) => setSaveAsDraft(e.target.checked)} className="rounded border-gray-300 text-teal-600" />
            {L('saveAsDraft', 'Save as a draft and post it later')}
          </label>
        )}
        <button type="submit" disabled={saving} className="btn-primary px-4 py-2 text-sm flex items-center gap-1.5 disabled:opacity-60">
          {saving && <Loader2 size={14} className="animate-spin" />} {draftId ? L('saveChanges', 'Save changes') : saveAsDraft ? L('saveDraft', 'Save draft') : L('savePurchaseReturn', 'Save purchase return')}
        </button>
      </div>
    </form>
  );
}
