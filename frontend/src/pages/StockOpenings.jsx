import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';

// Opening stock: the counted quantities a warehouse starts with, with their cost. Posting it puts the
// units into stock and writes the opening document; a draft can be posted later or thrown away.
const today = () => new Date().toISOString().slice(0, 10);

export default function StockOpenings() {
  const { t, lang } = useLanguage();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);

  const [modal, setModal] = useState(false);
  // null means the form is creating a new document; a row means it is editing that draft.
  const [editRow, setEditRow] = useState(null);
  const [warehouseId, setWarehouseId] = useState('');
  const [reference, setReference] = useState('');
  const [date, setDate] = useState(today());
  const [notes, setNotes] = useState('');
  const [asDraft, setAsDraft] = useState(false);
  const [lines, setLines] = useState([{ productId: '', quantity: '1', unitCost: '' }]);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [cancelRow, setCancelRow] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelError, setCancelError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/stock-openings');
      setRows((res.data || []).map((o) => ({
        ...o,
        numberText: o.number || L('draft', 'Draft'),
        itemsText: (o.items || []).map((i) => `${i.name} ×${i.quantity}`).join(', ') || '—',
        unitsText: fmtAmount(o.summary?.units || 0),
        valueText: [Number(o.summary?.valueUsd) ? `USD ${fmtAmount(o.summary.valueUsd)}` : '', Number(o.summary?.valueKz) ? `Kz ${fmtAmount(o.summary.valueKz)}` : ''].filter(Boolean).join(' · ') || '—',
      })));
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [w, p] = await Promise.all([api.get('/warehouses'), api.get('/products')]);
        if (!alive) return;
        setWarehouses((w.data || []).filter((x) => x.isActive !== false));
        setProducts(p.data || []);
      } catch { /* the form reports what is missing when it cannot save */ }
    })();
    return () => { alive = false; };
  }, []);

  const productById = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products]);
  const warehouseName = (id) => (warehouses.find((w) => w.id === id) || {}).name || L('mainWarehouse', 'Main warehouse');
  const setLine = (i, patch) => setLines((prev) => prev.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
  const pickProduct = (i, id) => {
    const p = productById[id];
    setLine(i, { productId: id, unitCost: p ? String(p.cost ?? '') : '' });
  };

  const totals = useMemo(() => {
    const out = { USD: 0, Kz: 0 };
    lines.forEach((l) => {
      const p = productById[l.productId];
      if (!p) return;
      out[p.currency === 'Kz' ? 'Kz' : 'USD'] += (Number(l.quantity) || 0) * (Number(l.unitCost) || 0);
    });
    return out;
  }, [lines, productById]);

  const closeForm = () => {
    setModal(false);
    setEditRow(null);
    setFormError('');
    setLines([{ productId: '', quantity: '1', unitCost: '' }]);
    setReference(''); setNotes(''); setAsDraft(false); setWarehouseId(''); setDate(today());
  };

  // Editing a draft: the backend replaces the whole document, so the form is filled from the row and
  // sends every field back. Only a draft can be edited; a posted document is cancelled instead.
  const openEdit = (row) => {
    setEditRow(row);
    setWarehouseId(row.warehouseId || '');
    setReference(row.reference || '');
    setDate(row.date ? String(row.date).slice(0, 10) : today());
    setNotes(row.notes || '');
    setAsDraft(true);
    setLines((row.items || []).map((i) => ({ productId: i.productId, quantity: String(i.quantity), unitCost: String(i.unitCost) })));
    setFormError('');
    setModal(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const items = lines.filter((l) => l.productId).map((l) => ({ productId: l.productId, quantity: Number(l.quantity) || 0, unitCost: Number(l.unitCost) || 0 }));
    if (!items.length || items.some((i) => !(i.quantity > 0))) {
      setFormError(L('openingNeedsLines', 'Add at least one product with a quantity greater than zero.'));
      return;
    }
    // Opening stock is what the units are worth at cost, so a zero cost is refused here rather than
    // posted as free stock that later reads as zero profit on every sale.
    if (items.some((i) => !(i.unitCost > 0))) {
      setFormError(L('openingNeedsCost', 'Enter the cost of every item. Opening stock is valued at cost.'));
      return;
    }
    setSaving(true);
    try {
      const body = {
        warehouseId: warehouseId || undefined,
        reference: reference.trim(),
        items,
        date,
        notes: notes.trim(),
      };
      const res = editRow
        ? await api.put(`/stock-openings/${editRow.id}`, body)
        : await api.post('/stock-openings', { ...body, status: asDraft ? 'DRAFT' : 'POSTED' });
      const number = res?.data?.number || L('draft', 'Draft');
      closeForm();
      setToast(`${number} — ${L('saved', 'saved')}`);
      load();
    } catch (err) {
      setFormError(errorText(err, lang));
    } finally {
      setSaving(false);
    }
  };

  const postDraft = async (row) => {
    try {
      const res = await api.post(`/stock-openings/${row.id}/post`, { date });
      setToast(`${res?.data?.number || row.numberText} — ${L('posted', 'posted')}`);
      load();
    } catch (err) {
      setToast(errorText(err, lang));
    }
  };

  const discardDraft = async (row) => {
    try {
      await api.post(`/stock-openings/${row.id}/discard`);
      setToast(`${row.numberText} — ${L('discarded', 'discarded')}`);
      load();
    } catch (err) {
      setToast(errorText(err, lang));
    }
  };

  const confirmCancel = async () => {
    if (!cancelRow) return;
    if (!cancelReason.trim()) { setCancelError(L('cancelNeedsReason', 'Say why the opening is cancelled.')); return; }
    try {
      await api.post(`/stock-openings/${cancelRow.id}/cancel`, { reason: cancelReason.trim() });
      setToast(`${cancelRow.numberText} — ${L('cancelled', 'cancelled')}`);
      setCancelRow(null);
      load();
    } catch (err) {
      setCancelError(errorText(err, lang));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-gray-900">{L('stockOpenings', 'Opening Stock')}</h1>
          <button onClick={load} title={L('refresh', 'Refresh')} className="text-gray-400 hover:text-teal-600 transition-colors">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
        <button onClick={() => { closeForm(); setModal(true); }} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
          <Plus className="w-4 h-4" />
          {L('newOpening', 'New opening stock')}
        </button>
      </div>

      {error ? (
        <div className="bg-white rounded-xl border border-gray-200 p-6 text-center text-sm text-red-600">{error}</div>
      ) : loading ? (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
          <span className="inline-block w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {[L('document', 'Document'), L('reference', 'Reference'), L('date', 'Date'), L('warehouse', 'Warehouse'), L('items', 'Items'), L('units', 'Units'), L('valueAtCost', 'Value at cost'), L('status', 'Status')].map((h) => (
                  <th key={h} className="py-3 px-4 text-left font-medium text-gray-500 whitespace-nowrap">{h}</th>
                ))}
                <th className="py-3 px-4" />
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr><td colSpan={9} className="py-10 text-center text-gray-400">{L('noOpenings', 'No opening stock documents yet.')}</td></tr>
              ) : rows.map((r) => (
                <tr key={r.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/60">
                  <td className="py-3 px-4 font-medium text-teal-600 whitespace-nowrap">{r.numberText}</td>
                  <td className="py-3 px-4 text-gray-600">{r.reference || '—'}</td>
                  <td className="py-3 px-4 text-gray-700 whitespace-nowrap">{r.date || '—'}</td>
                  <td className="py-3 px-4 text-gray-700 whitespace-nowrap">{warehouseName(r.warehouseId)}</td>
                  <td className="py-3 px-4 text-gray-600">{r.itemsText}</td>
                  <td className="py-3 px-4 text-gray-700 tabular-nums">{r.unitsText}</td>
                  <td className="py-3 px-4 text-gray-700 tabular-nums whitespace-nowrap">{r.valueText}</td>
                  <td className="py-3 px-4"><StatusBadge status={r.status} /></td>
                  <td className="py-3 px-4 text-right whitespace-nowrap min-w-[190px]"><div className="flex items-center justify-end gap-3">
                    {r.status === 'DRAFT' && (
                      <>
                        <button onClick={() => openEdit(r)} className="whitespace-nowrap text-xs font-medium text-gray-600 hover:text-gray-800">{L('edit', 'Edit')}</button>
                        <button onClick={() => postDraft(r)} className="whitespace-nowrap text-xs font-medium text-teal-600 hover:text-teal-700">{L('post', 'Post')}</button>
                        <button onClick={() => discardDraft(r)} className="whitespace-nowrap text-xs font-medium text-gray-500 hover:text-gray-700">{L('discard', 'Discard')}</button>
                      </>
                    )}
                    {r.status === 'POSTED' && (
                      <button onClick={() => { setCancelRow(r); setCancelReason(''); setCancelError(''); }} className="whitespace-nowrap text-xs font-medium text-red-600 hover:text-red-700">{L('cancel', 'Cancel')}</button>
                    )}
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modal} onClose={closeForm} title={editRow ? `${L('edit', 'Edit')} ${editRow.numberText || ''}` : L('newOpening', 'New opening stock')} footer={false} wide>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('warehouse', 'Warehouse')}</label>
              <select value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} className="input-field">
                <option value="">{L('mainWarehouse', 'Main warehouse')}</option>
                {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('reference', 'Reference')}</label>
              <input type="text" value={reference} onChange={(e) => setReference(e.target.value)} className="input-field" placeholder={L('countSheet', 'Count sheet')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('date', 'Date')}</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-field" />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-medium text-gray-700">{L('items', 'Items')}</label>
              <button type="button" onClick={() => setLines((p) => [...p, { productId: '', quantity: '1', unitCost: '' }])} className="flex items-center gap-1 text-xs text-teal-700 hover:text-teal-800">
                <Plus size={13} /> {L('addLine', 'Add line')}
              </button>
            </div>
            <div className="space-y-2">
              {lines.map((l, i) => {
                const p = productById[l.productId];
                return (
                  <div key={i} className="flex items-end gap-2">
                    <div className="flex-1">
                      <select value={l.productId} onChange={(e) => pickProduct(i, e.target.value)} className="input-field">
                        <option value="">{L('chooseProduct', 'Choose a product')}</option>
                        {products.map((prod) => <option key={prod.id} value={prod.id}>{prod.name} ({prod.sku})</option>)}
                      </select>
                    </div>
                    <div className="w-20">
                      <input type="number" min="0" step="0.001" value={l.quantity} onChange={(e) => setLine(i, { quantity: e.target.value })} className="input-field" placeholder={L('qty', 'Qty')} />
                    </div>
                    <div className="w-28">
                      <input type="number" min="0" step="0.01" value={l.unitCost} onChange={(e) => setLine(i, { unitCost: e.target.value })} className="input-field" placeholder={L('cost', 'Cost')} />
                    </div>
                    <div className="w-28 pb-2 text-right text-sm text-gray-700 tabular-nums">
                      {p ? `${fmtAmount((Number(l.quantity) || 0) * (Number(l.unitCost) || 0))} ${p.currency}` : '—'}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-2 text-sm text-gray-700">
              {L('valueAtCost', 'Value at cost')}: <span className="font-semibold">USD {fmtAmount(totals.USD)}</span>
              <span className="text-gray-400 mx-2">·</span>
              <span className="font-semibold">Kz {fmtAmount(totals.Kz)}</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('notes', 'Notes')}</label>
            <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} className="input-field" />
          </div>

          {!editRow && (
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" checked={asDraft} onChange={(e) => setAsDraft(e.target.checked)} className="rounded border-gray-300 text-teal-600" />
              {L('saveAsDraft', 'Save as a draft and post it later')}
            </label>
          )}

          {formError && <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{formError}</div>}

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary px-4 py-2 text-sm disabled:opacity-60">{editRow ? L('saveChanges', 'Save changes') : L('saveOpening', 'Save opening stock')}</button>
          </div>
        </form>
      </Modal>

      <Modal open={!!cancelRow} onClose={() => setCancelRow(null)} title={`${L('cancel', 'Cancel')} ${cancelRow ? cancelRow.numberText : ''}`} footer={false}>
        <div className="space-y-3">
          <p className="text-sm text-gray-600">{L('cancelOpeningHint', 'Cancelling takes the opening units back out of stock.')}</p>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('reason', 'Reason')}</label>
            <input type="text" value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} className="input-field" />
            {cancelError && <p className="mt-1 text-xs text-red-600">{cancelError}</p>}
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setCancelRow(null)} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">{L('back', 'Back')}</button>
            <button onClick={confirmCancel} className="btn-primary px-4 py-2 text-sm">{L('cancelOpening', 'Cancel the opening')}</button>
          </div>
        </div>
      </Modal>

      <Toast message={toast} show={!!toast} onClose={() => setToast('')} />
    </div>
  );
}
