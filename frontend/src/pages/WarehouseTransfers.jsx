import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';

// Stock moving between warehouses. A transfer leaves the source when it is created and lands in the
// destination when it is received; anything that arrives short becomes a difference a manager has to
// resolve. This is stock, not money, and it never touches a cashbox.
const day = (d) => (d ? String(d).slice(0, 10) : '');
const today = () => new Date().toISOString().slice(0, 10);

export default function WarehouseTransfers() {
  const { t, lang } = useLanguage();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);

  const [rows, setRows] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [modal, setModal] = useState(false);
  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  const [driver, setDriver] = useState('');
  const [notes, setNotes] = useState('');
  const [lines, setLines] = useState([{ productId: '', quantity: '1' }]);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [receiveRow, setReceiveRow] = useState(null);
  const [received, setReceived] = useState([]);
  const [receiveNotes, setReceiveNotes] = useState('');
  const [receiveError, setReceiveError] = useState('');

  const [resolveRow, setResolveRow] = useState(null);
  const [resolveLine, setResolveLine] = useState(null);
  const [resolution, setResolution] = useState('WRITE_OFF');
  const [resolveNotes, setResolveNotes] = useState('');
  const [resolveError, setResolveError] = useState('');

  const [cancelRow, setCancelRow] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelError, setCancelError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/warehouse-transfers');
      setRows((res.data || []).map((x) => ({
        ...x,
        dateText: day(x.date),
        qtyText: fmtAmount((x.items || []).reduce((s, i) => s + Number(i.quantity || 0), 0)),
        itemsText: (x.items || []).map((i) => `${i.name} ×${i.quantity}`).join(', '),
        lossText: Number(x.lossValue?.usd) || Number(x.lossValue?.kz)
          ? [Number(x.lossValue.usd) ? `USD ${fmtAmount(x.lossValue.usd)}` : '', Number(x.lossValue.kz) ? `Kz ${fmtAmount(x.lossValue.kz)}` : ''].filter(Boolean).join(' · ')
          : '—',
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
      } catch {
        // the form says what is missing when the lists are empty
      }
    })();
    return () => { alive = false; };
  }, []);

  const productById = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products]);
  const warehouseName = (id) => (warehouses.find((w) => w.id === id) || {}).name || '—';

  const setLine = (i, patch) => setLines((prev) => prev.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!fromId || !toId) { setFormError(L('chooseBothWarehouses', 'Choose the warehouse it leaves and the one it goes to.')); return; }
    if (fromId === toId) { setFormError(L('sameWarehouse', 'A transfer needs two different warehouses.')); return; }
    const items = lines.filter((l) => l.productId).map((l) => ({ productId: l.productId, quantity: Number(l.quantity) || 0 }));
    if (!items.length || items.some((i) => !(i.quantity > 0))) {
      setFormError(L('transferNeedsLines', 'Add at least one product with a quantity greater than zero.'));
      return;
    }
    setSaving(true);
    try {
      const res = await api.post('/warehouse-transfers', { fromWarehouseId: fromId, toWarehouseId: toId, items, notes: notes.trim(), driver: driver.trim() });
      const number = res?.data?.number;
      setModal(false);
      setLines([{ productId: '', quantity: '1' }]); setDriver(''); setNotes('');
      setToast(number ? `${number} — ${L('saved', 'saved')}` : L('saved', 'saved'));
      load();
    } catch (err) {
      setFormError(errorText(err, lang));
    } finally {
      setSaving(false);
    }
  };

  const openReceive = (row) => {
    setReceiveRow(row);
    setReceiveNotes('');
    setReceiveError('');
    setReceived((row.items || []).map((i) => ({ productId: i.productId, stockBucket: i.stockBucket, name: i.name, sent: i.quantity, receivedQuantity: String(i.quantity) })));
  };

  const confirmReceive = async () => {
    if (!receiveRow) return;
    try {
      const res = await api.post(`/warehouse-transfers/${receiveRow.id}/receive`, {
        items: received.map((r) => ({ productId: r.productId, stockBucket: r.stockBucket, receivedQuantity: Number(r.receivedQuantity) || 0 })),
        notes: receiveNotes.trim(),
      });
      setToast(`${res?.data?.number || receiveRow.number} — ${L('received', 'received')}`);
      setReceiveRow(null);
      load();
    } catch (err) {
      setReceiveError(errorText(err, lang));
    }
  };

  // A shortfall is resolved by a manager: write it off as lost, or record that it turned up.
  const openResolve = (row) => {
    const open = (row.differences || []).filter((d) => d.status === 'UNDER_REVIEW');
    setResolveRow(row);
    setResolveLine(open[0] || null);
    setResolution('WRITE_OFF');
    setResolveNotes('');
    setResolveError('');
  };

  const confirmResolve = async () => {
    if (!resolveRow || !resolveLine) return;
    try {
      const res = await api.post(`/warehouse-transfers/${resolveRow.id}/differences/resolve`, {
        productId: resolveLine.productId,
        stockBucket: resolveLine.stockBucket,
        resolution,
        notes: resolveNotes.trim(),
      });
      setToast(`${res?.data?.number || resolveRow.number} — ${L('differenceResolved', 'difference resolved')}`);
      setResolveRow(null);
      load();
    } catch (err) {
      setResolveError(errorText(err, lang));
    }
  };

  const confirmCancel = async () => {
    if (!cancelRow) return;
    if (!cancelReason.trim()) { setCancelError(L('cancelNeedsReason', 'Say why the transfer is cancelled.')); return; }
    try {
      await api.post(`/warehouse-transfers/${cancelRow.id}/cancel`, { reason: cancelReason.trim() });
      setToast(`${cancelRow.number} — ${L('cancelled', 'cancelled')}`);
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
          <h1 className="text-2xl font-bold text-gray-900">{L('warehouseTransfers', 'Warehouse Transfers')}</h1>
          <button onClick={load} title={L('refresh', 'Refresh')} className="text-gray-400 hover:text-teal-600 transition-colors">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
        <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
          <Plus className="w-4 h-4" />
          {L('newTransfer', 'New transfer')}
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
                {[L('transferNo', 'Transfer No.'), L('date', 'Date'), L('from', 'From'), L('to', 'To'), L('items', 'Items'), L('qty', 'Qty'), L('shortfall', 'Shortfall at cost'), L('driver', 'Driver'), L('status', 'Status')].map((h) => (
                  <th key={h} className="py-3 px-4 text-left font-medium text-gray-500 whitespace-nowrap">{h}</th>
                ))}
                <th className="py-3 px-4" />
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr><td colSpan={10} className="py-10 text-center text-gray-400">{L('noWarehouseTransfers', 'No warehouse transfers yet.')}</td></tr>
              ) : rows.map((r) => (
                <tr key={r.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/60">
                  <td className="py-3 px-4 font-medium text-teal-600 whitespace-nowrap">{r.number}</td>
                  <td className="py-3 px-4 text-gray-700 whitespace-nowrap">{r.dateText}</td>
                  <td className="py-3 px-4 text-gray-700 whitespace-nowrap">{warehouseName(r.fromWarehouseId)}</td>
                  <td className="py-3 px-4 text-gray-700 whitespace-nowrap">{warehouseName(r.toWarehouseId)}</td>
                  <td className="py-3 px-4 text-gray-600">{r.itemsText}</td>
                  <td className="py-3 px-4 text-gray-700 tabular-nums">{r.qtyText}</td>
                  <td className="py-3 px-4 text-gray-700 tabular-nums whitespace-nowrap">{r.lossText}</td>
                  <td className="py-3 px-4 text-gray-600">{r.driver || '—'}</td>
                  <td className="py-3 px-4"><StatusBadge status={String(r.status).replace(/_/g, ' ')} /></td>
                  <td className="py-3 px-4 text-right whitespace-nowrap min-w-[190px]"><div className="flex items-center justify-end gap-3">
                    {r.hasOpenDifferences && (
                      <button onClick={() => openResolve(r)} className="whitespace-nowrap text-xs font-medium text-amber-600 hover:text-amber-700">{L('resolve', 'Resolve')}</button>
                    )}
                    {String(r.status).toUpperCase() === 'IN_TRANSIT' && (
                      <>
                        <button onClick={() => openReceive(r)} className="whitespace-nowrap text-xs font-medium text-teal-600 hover:text-teal-700">{L('receive', 'Receive')}</button>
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

      <Modal open={modal} onClose={() => setModal(false)} title={L('newTransfer', 'New transfer')} footer={false} wide>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('from', 'From')}</label>
              <select value={fromId} onChange={(e) => setFromId(e.target.value)} className="input-field">
                <option value="">{L('chooseWarehouse', 'Choose a warehouse')}</option>
                {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('to', 'To')}</label>
              <select value={toId} onChange={(e) => setToId(e.target.value)} className="input-field">
                <option value="">{L('chooseWarehouse', 'Choose a warehouse')}</option>
                {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-medium text-gray-700">{L('items', 'Items')}</label>
              <button type="button" onClick={() => setLines((p) => [...p, { productId: '', quantity: '1' }])} className="flex items-center gap-1 text-xs text-teal-700 hover:text-teal-800">
                <Plus size={13} /> {L('addLine', 'Add line')}
              </button>
            </div>
            <div className="space-y-2">
              {lines.map((l, i) => (
                <div key={i} className="flex items-end gap-2">
                  <div className="flex-1">
                    <select value={l.productId} onChange={(e) => setLine(i, { productId: e.target.value })} className="input-field">
                      <option value="">{L('chooseProduct', 'Choose a product')}</option>
                      {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku}) · {fmtAmount(p.stock)} {L('inStock', 'in stock')}</option>)}
                    </select>
                  </div>
                  <div className="w-24">
                    <input type="number" min="0" step="0.001" value={l.quantity} onChange={(e) => setLine(i, { quantity: e.target.value })} className="input-field" placeholder={L('qty', 'Qty')} />
                  </div>
                  <div className="w-24 pb-2 text-right text-sm text-gray-600">
                    {productById[l.productId] ? productById[l.productId].currency : ''}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('driver', 'Driver')}</label>
              <input type="text" value={driver} onChange={(e) => setDriver(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('notes', 'Notes')}</label>
              <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} className="input-field" />
            </div>
          </div>

          {formError && <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{formError}</div>}

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary px-4 py-2 text-sm disabled:opacity-60">{L('saveTransfer', 'Save transfer')}</button>
          </div>
        </form>
      </Modal>

      <Modal open={!!receiveRow} onClose={() => setReceiveRow(null)} title={`${L('receive', 'Receive')} ${receiveRow ? receiveRow.number : ''}`} footer={false} wide>
        <div className="space-y-3">
          <p className="text-sm text-gray-600">{L('receiveHint', 'Enter what actually arrived. Anything short is recorded as a difference for a manager to resolve.')}</p>
          {received.map((r, i) => (
            <div key={`${r.productId}-${r.stockBucket}`} className="flex items-center gap-3">
              <div className="flex-1 text-sm text-gray-700">{r.name}<span className="block text-xs text-gray-500">{L('sent', 'Sent')} {fmtAmount(r.sent)}</span></div>
              <div className="w-28">
                <input
                  type="number"
                  min="0"
                  step="0.001"
                  value={r.receivedQuantity}
                  onChange={(e) => setReceived((prev) => prev.map((x, idx) => (idx === i ? { ...x, receivedQuantity: e.target.value } : x)))}
                  className="input-field"
                />
              </div>
            </div>
          ))}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('notes', 'Notes')}</label>
            <input type="text" value={receiveNotes} onChange={(e) => setReceiveNotes(e.target.value)} className="input-field" />
          </div>
          {receiveError && <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{receiveError}</div>}
          <div className="flex justify-end gap-2">
            <button onClick={() => setReceiveRow(null)} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">{L('back', 'Back')}</button>
            <button onClick={confirmReceive} className="btn-primary px-4 py-2 text-sm">{L('confirmReceipt', 'Confirm receipt')}</button>
          </div>
        </div>
      </Modal>

      <Modal open={!!resolveRow} onClose={() => setResolveRow(null)} title={`${L('resolve', 'Resolve')} ${resolveRow ? resolveRow.number : ''}`} footer={false}>
        <div className="space-y-3">
          <p className="text-sm text-gray-600">{L('resolveHint', 'Say what happened to the missing units. Writing them off records a loss at cost; marking them found puts them into stock.')}</p>
          {resolveRow && (resolveRow.differences || []).filter((d) => d.status === 'UNDER_REVIEW').map((d) => {
            const line = (resolveRow.items || []).find((i) => String(i.productId) === String(d.productId) && i.stockBucket === d.stockBucket);
            const active = resolveLine && String(resolveLine.productId) === String(d.productId) && resolveLine.stockBucket === d.stockBucket;
            return (
              <button
                key={`${d.productId}-${d.stockBucket}`}
                onClick={() => setResolveLine(d)}
                className={`w-full text-left flex items-center justify-between rounded-lg border px-3 py-2 text-sm ${active ? 'border-teal-400 bg-teal-50' : 'border-gray-200 hover:bg-gray-50'}`}
              >
                <span className="text-gray-800">{line ? line.name : d.productId}<span className="text-gray-400"> · {d.stockBucket}</span></span>
                <span className="tabular-nums text-gray-700">{fmtAmount(d.quantity)} {line ? line.currency : ''}</span>
              </button>
            );
          })}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('resolution', 'Resolution')}</label>
            <select value={resolution} onChange={(e) => setResolution(e.target.value)} className="input-field">
              <option value="WRITE_OFF">{L('writeOff', 'Write off as lost')}</option>
              <option value="FOUND">{L('found', 'It turned up — put it in stock')}</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('notes', 'Notes')}</label>
            <input type="text" value={resolveNotes} onChange={(e) => setResolveNotes(e.target.value)} className="input-field" />
          </div>
          {resolveError && <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{resolveError}</div>}
          <div className="flex justify-end gap-2">
            <button onClick={() => setResolveRow(null)} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">{L('back', 'Back')}</button>
            <button onClick={confirmResolve} className="btn-primary px-4 py-2 text-sm">{L('saveResolution', 'Save resolution')}</button>
          </div>
        </div>
      </Modal>

      <Modal open={!!cancelRow} onClose={() => setCancelRow(null)} title={`${L('cancel', 'Cancel')} ${cancelRow ? cancelRow.number : ''}`} footer={false}>
        <div className="space-y-3">
          <p className="text-sm text-gray-600">{L('cancelTransferHint', 'Cancelling puts the stock back in the warehouse it left.')}</p>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('reason', 'Reason')}</label>
            <input type="text" value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} className="input-field" />
            {cancelError && <p className="mt-1 text-xs text-red-600">{cancelError}</p>}
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setCancelRow(null)} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">{L('back', 'Back')}</button>
            <button onClick={confirmCancel} className="btn-primary px-4 py-2 text-sm">{L('cancelTransfer', 'Cancel the transfer')}</button>
          </div>
        </div>
      </Modal>

      <Toast message={toast} show={!!toast} onClose={() => setToast('')} />
    </div>
  );
}
