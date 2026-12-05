import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';

// A proforma is a priced offer to a customer: it moves no stock and no money. Turning it into an
// invoice is the moment it becomes real, and that is done from here.
const today = () => new Date().toISOString().slice(0, 10);
const priceFor = (product, list) => {
  const key = String(list || 'CASH').toLowerCase();
  const prices = product?.prices || {};
  const v = prices[key];
  return Number(v !== undefined && v !== null ? v : product?.price || 0);
};

const PRICE_LISTS = ['CASH', 'CREDIT', 'WHOLESALE'];
const PRICE_LABELS = { CASH: ['cash', 'Cash'], CREDIT: ['credit', 'Credit'], WHOLESALE: ['wholesale', 'Wholesale'] };

export default function Proformas() {
  const { t, lang } = useLanguage();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);

  const [modal, setModal] = useState(false);
  // null while creating; a row while editing that draft, which loads the saved lines first.
  const [editRow, setEditRow] = useState(null);
  const [customerId, setCustomerId] = useState('');
  const [priceList, setPriceList] = useState('CASH');
  const [validUntil, setValidUntil] = useState('');
  const [notes, setNotes] = useState('');
  const [lines, setLines] = useState([{ productId: '', quantity: '1', unitPrice: '' }]);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [cancelRow, setCancelRow] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelError, setCancelError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/proformas');
      setRows((res.data || []).map((p) => ({
        ...p,
        totalText: [Number(p.total?.usd) ? `USD ${fmtAmount(p.total.usd)}` : '', Number(p.total?.kz) ? `Kz ${fmtAmount(p.total.kz)}` : ''].filter(Boolean).join(' · ') || '—',
        customerText: p.customer || L('walkIn', 'Walk-in'),
        invoiceText: p.invoiceNumber || '—',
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
        const [c, p] = await Promise.all([api.get('/customers'), api.get('/products')]);
        if (!alive) return;
        setCustomers(c.data || []);
        setProducts(p.data || []);
      } catch {
        // the form stays usable without them and says so when it cannot save
      }
    })();
    return () => { alive = false; };
  }, []);

  const productById = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products]);
  const setLine = (i, patch) => setLines((prev) => prev.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
  const pickProduct = (i, id) => {
    const p = productById[id];
    setLine(i, { productId: id, unitPrice: p ? String(priceFor(p, priceList)) : '' });
  };

  const totals = useMemo(() => {
    const out = { USD: 0, Kz: 0 };
    lines.forEach((l) => {
      const p = productById[l.productId];
      if (!p) return;
      out[p.currency === 'Kz' ? 'Kz' : 'USD'] += (Number(l.quantity) || 0) * (Number(l.unitPrice) || 0);
    });
    return out;
  }, [lines, productById]);

  const closeForm = () => {
    setModal(false);
    setEditRow(null);
    setFormError('');
    setLines([{ productId: '', quantity: '1', unitPrice: '' }]);
    setCustomerId(''); setPriceList('CASH'); setValidUntil(''); setNotes('');
  };

  // Editing a draft: the backend only accepts edits while the proforma is still a draft, and it re-prices
  // the lines from the price list. The saved lines are read first so nothing is lost on save.
  const openEdit = async (row) => {
    setFormError('');
    try {
      const res = await api.get(`/proformas/${row.id}`);
      const d = res?.data || {};
      setEditRow(row);
      setCustomerId(d.customerId || '');
      setPriceList(d.priceList || 'CASH');
      setValidUntil(d.validUntil || '');
      setNotes(d.notes || '');
      setLines((d.items || []).map((i) => ({ productId: i.productId, quantity: String(i.quantity), unitPrice: String(i.unitPrice) })));
      setModal(true);
    } catch (err) {
      setToast(errorText(err, lang));
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const items = lines.filter((l) => l.productId).map((l) => ({ productId: l.productId, quantity: Number(l.quantity) || 0, unitPrice: Number(l.unitPrice) || 0 }));
    if (!items.length || items.some((i) => !(i.quantity > 0))) {
      setFormError(L('proformaNeedsLines', 'Add at least one product with a quantity greater than zero.'));
      return;
    }
    setSaving(true);
    try {
      const body = {
        customerId: customerId || undefined,
        priceList,
        items,
        validUntil: validUntil || undefined,
        notes: notes.trim(),
      };
      const res = editRow ? await api.put(`/proformas/${editRow.id}`, body) : await api.post('/proformas', body);
      const number = res?.data?.number;
      closeForm();
      setToast(number ? `${number} — ${L('saved', 'saved')}` : L('saved', 'saved'));
      load();
    } catch (err) {
      setFormError(errorText(err, lang));
    } finally {
      setSaving(false);
    }
  };

  const convert = async (row) => {
    try {
      const res = await api.post(`/proformas/${row.id}/convert`, {});
      setToast(`${row.number} → ${res?.data?.invoiceNumber || L('invoice', 'invoice')}`);
      load();
    } catch (err) {
      setToast(errorText(err, lang));
    }
  };

  const confirmCancel = async () => {
    if (!cancelRow) return;
    if (!cancelReason.trim()) { setCancelError(L('cancelNeedsReason', 'Say why the proforma is cancelled.')); return; }
    try {
      await api.post(`/proformas/${cancelRow.id}/cancel`, { reason: cancelReason.trim() });
      setToast(`${cancelRow.number} — ${L('cancelled', 'cancelled')}`);
      setCancelRow(null);
      load();
    } catch (err) {
      setCancelError(errorText(err, lang));
    }
  };

  const shown = statusFilter === 'All' ? rows : rows.filter((r) => r.status === statusFilter);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-gray-900">{L('proformas', 'Proformas')}</h1>
          <button onClick={load} title={L('refresh', 'Refresh')} className="text-gray-400 hover:text-teal-600 transition-colors">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-40">
            {['All', 'Draft', 'Converted', 'Cancelled', 'Expired'].map((s) => <option key={s} value={s}>{s === 'All' ? L('all', 'All') : s}</option>)}
          </select>
          <button onClick={() => { closeForm(); setModal(true); }} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" />
            {L('newProforma', 'New proforma')}
          </button>
        </div>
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
                {[L('proformaNo', 'Proforma No.'), L('date', 'Date'), L('validUntil', 'Valid until'), L('customer', 'Customer'), L('priceList', 'Price list'), L('items', 'Items'), L('total', 'Total'), L('status', 'Status'), L('invoice', 'Invoice')].map((h) => (
                  <th key={h} className="py-3 px-4 text-left font-medium text-gray-500 whitespace-nowrap">{h}</th>
                ))}
                <th className="py-3 px-4" />
              </tr>
            </thead>
            <tbody>
              {shown.length === 0 ? (
                <tr><td colSpan={10} className="py-10 text-center text-gray-400">{L('noProformas', 'No proformas yet.')}</td></tr>
              ) : shown.map((r) => (
                <tr key={r.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/60">
                  <td className="py-3 px-4 font-medium text-teal-600 whitespace-nowrap">{r.number}</td>
                  <td className="py-3 px-4 text-gray-700 whitespace-nowrap">{r.date}</td>
                  <td className="py-3 px-4 text-gray-700 whitespace-nowrap">{r.validUntil || '—'}</td>
                  <td className="py-3 px-4 text-gray-700">{r.customerText}</td>
                  <td className="py-3 px-4 text-gray-600">{r.priceList || '—'}</td>
                  <td className="py-3 px-4 text-gray-600 tabular-nums">{r.itemsCount}</td>
                  <td className="py-3 px-4 text-gray-700 tabular-nums whitespace-nowrap">{r.totalText}</td>
                  <td className="py-3 px-4"><StatusBadge status={r.status} /></td>
                  <td className="py-3 px-4 text-gray-600 whitespace-nowrap">{r.invoiceText}</td>
                  <td className="py-3 px-4 text-right whitespace-nowrap min-w-[190px]"><div className="flex items-center justify-end gap-3">
                    {r.status === 'Draft' && (
                      <>
                        <button onClick={() => openEdit(r)} className="whitespace-nowrap text-xs font-medium text-gray-600 hover:text-gray-800">{L('edit', 'Edit')}</button>
                        <button onClick={() => convert(r)} className="whitespace-nowrap text-xs font-medium text-teal-600 hover:text-teal-700">{L('convert', 'Convert to invoice')}</button>
                        <button onClick={() => { setCancelRow(r); setCancelReason(''); setCancelError(''); }} className="whitespace-nowrap text-xs font-medium text-red-600 hover:text-red-700">{L('cancel', 'Cancel')}</button>
                      </>
                    )}
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modal} onClose={closeForm} title={editRow ? `${L('edit', 'Edit')} ${editRow.number || ''}` : L('newProforma', 'New proforma')} footer={false} wide>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('customer', 'Customer')}</label>
              <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="input-field">
                <option value="">{L('walkIn', 'Walk-in customer')}</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name}{c.code ? ` (${c.code})` : ''}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('priceList', 'Price list')}</label>
              <select value={priceList} onChange={(e) => setPriceList(e.target.value)} className="input-field">
                {/* A saved draft can carry a price list that is not one of these three; it is shown as it
                    is, so editing does not quietly move the draft to another price list. */}
                {(PRICE_LISTS.includes(priceList) ? PRICE_LISTS : [priceList, ...PRICE_LISTS]).filter(Boolean).map((pl) => (
                  <option key={pl} value={pl}>{PRICE_LABELS[pl] ? L(PRICE_LABELS[pl][0], PRICE_LABELS[pl][1]) : pl}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('validUntil', 'Valid until')}</label>
              <input type="date" value={validUntil} min={today()} onChange={(e) => setValidUntil(e.target.value)} className="input-field" />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-medium text-gray-700">{L('items', 'Items')}</label>
              <button type="button" onClick={() => setLines((p) => [...p, { productId: '', quantity: '1', unitPrice: '' }])} className="flex items-center gap-1 text-xs text-teal-700 hover:text-teal-800">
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
                      <input type="number" min="0" step="0.01" value={l.unitPrice} onChange={(e) => setLine(i, { unitPrice: e.target.value })} className="input-field" placeholder={L('price', 'Price')} />
                    </div>
                    <div className="w-28 pb-2 text-right text-sm text-gray-700 tabular-nums">
                      {p ? `${fmtAmount((Number(l.quantity) || 0) * (Number(l.unitPrice) || 0))} ${p.currency}` : '—'}
                    </div>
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

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('notes', 'Notes')}</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="input-field" />
          </div>

          {formError && <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{formError}</div>}

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary px-4 py-2 text-sm disabled:opacity-60">{editRow ? L('saveChanges', 'Save changes') : L('saveProforma', 'Save proforma')}</button>
          </div>
        </form>
      </Modal>

      <Modal open={!!cancelRow} onClose={() => setCancelRow(null)} title={`${L('cancel', 'Cancel')} ${cancelRow ? cancelRow.number : ''}`} footer={false}>
        <div className="space-y-3">
          <p className="text-sm text-gray-600">{L('cancelProformaHint', 'A cancelled proforma can no longer be turned into an invoice.')}</p>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('reason', 'Reason')}</label>
            <input type="text" value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} className="input-field" />
            {cancelError && <p className="mt-1 text-xs text-red-600">{cancelError}</p>}
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setCancelRow(null)} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">{L('back', 'Back')}</button>
            <button onClick={confirmCancel} className="btn-primary px-4 py-2 text-sm">{L('cancelProforma', 'Cancel the proforma')}</button>
          </div>
        </div>
      </Modal>

      <Toast message={toast} show={!!toast} onClose={() => setToast('')} />
    </div>
  );
}
