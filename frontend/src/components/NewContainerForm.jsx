import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, Loader2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';

// A container order: goods bought from an external supplier, priced in USD, before they ship.
// It records what we owe the supplier and changes no stock; receiving the container is a separate
// step on the list.
const today = () => new Date().toISOString().slice(0, 10);

export default function NewContainerForm({ onSaved }) {
  const { t, lang } = useLanguage();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);

  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [supplierId, setSupplierId] = useState('');
  const [containerNumber, setContainerNumber] = useState('');
  const [departureDate, setDepartureDate] = useState(today());
  const [estimatedArrival, setEstimatedArrival] = useState('');
  const [notes, setNotes] = useState('');
  const [lines, setLines] = useState([{ productId: '', quantity: '1', unitCost: '' }]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [s, p] = await Promise.all([api.get('/suppliers'), api.get('/products')]);
        if (!alive) return;
        // A container is bought from an external supplier only; the backend refuses anything else.
        setSuppliers((s.data || []).filter((x) => x.type === 'EXTERNAL' && x.isActive !== false));
        setProducts(p.data || []);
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

  const total = lines.reduce((sum, l) => sum + (Number(l.quantity) || 0) * (Number(l.unitCost) || 0), 0);

  const setLine = (i, patch) => setLines((prev) => prev.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const errs = {};
    if (!supplierId) errs.supplier = L('chooseSupplier', 'Choose the supplier.');
    const items = lines
      .filter((l) => l.productId)
      .map((l) => ({ productId: l.productId, quantity: Number(l.quantity) || 0, unitCost: Number(l.unitCost) || 0 }));
    if (items.length === 0) errs.items = L('addOneLine', 'Add at least one product.');
    if (items.some((i) => i.quantity <= 0)) errs.items = L('quantityPositive', 'Every line needs a quantity above zero.');
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      const res = await api.post('/containers', {
        supplierId,
        containerNumber,
        departureDate: departureDate || undefined,
        estimatedArrival: estimatedArrival || undefined,
        notes,
        items,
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
            <option value="">{L('chooseSupplierShort', 'Choose an external supplier')}</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>{s.name}{s.code ? ` (${s.code})` : ''}</option>
            ))}
          </select>
          {fieldErrors.supplier
            ? <p className="mt-1 text-xs text-red-600">{fieldErrors.supplier}</p>
            : <p className="mt-1 text-xs text-gray-500">{L('externalOnly', 'Container orders are bought from external suppliers only.')}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('containerNumber', 'Container number')}</label>
          <input value={containerNumber} onChange={(e) => setContainerNumber(e.target.value)} className="input-field" placeholder="MSKU-1234567" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('departureDate', 'Departure date')}</label>
          <input type="date" value={departureDate} onChange={(e) => setDepartureDate(e.target.value)} className="input-field" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('estimatedArrival', 'Estimated arrival')}</label>
          <input type="date" value={estimatedArrival} onChange={(e) => setEstimatedArrival(e.target.value)} className="input-field" />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-sm font-medium text-gray-700">{L('goods', 'Goods (USD)')}</label>
          <button type="button" onClick={() => setLines((p) => [...p, { productId: '', quantity: '1', unitCost: '' }])} className="flex items-center gap-1 text-xs text-teal-700 hover:text-teal-800">
            <Plus size={13} /> {L('addLine', 'Add line')}
          </button>
        </div>
        {fieldErrors.items && <p className="mb-1 text-xs text-red-600">{fieldErrors.items}</p>}
        <div className="space-y-2">
          {lines.map((line, i) => (
            <div key={i} className="flex items-end gap-2">
              <div className="flex-1">
                <select value={line.productId} onChange={(e) => setLine(i, { productId: e.target.value })} className="input-field">
                  <option value="">{L('chooseProduct', 'Choose a product')}</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                  ))}
                </select>
              </div>
              <div className="w-20">
                <input type="number" min="0" step="1" value={line.quantity} onChange={(e) => setLine(i, { quantity: e.target.value })} className="input-field" placeholder={L('qty', 'Qty')} />
              </div>
              <div className="w-28">
                <input type="number" min="0" step="0.01" value={line.unitCost} onChange={(e) => setLine(i, { unitCost: e.target.value })} className="input-field" placeholder={L('unitCost', 'Unit cost')} />
              </div>
              <div className="w-28 pb-2 text-right text-sm text-gray-700 tabular-nums">
                {line.productId ? `USD ${fmtAmount((Number(line.quantity) || 0) * (Number(line.unitCost) || 0))}` : '—'}
              </div>
              <button type="button" onClick={() => setLines((prev) => (prev.length === 1 ? prev : prev.filter((_, idx) => idx !== i)))} className="p-2 text-gray-400 hover:text-red-600">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
        <div className="mt-2 text-sm text-gray-700">
          {L('goodsTotal', 'Goods total')}: <span className="font-semibold">USD {fmtAmount(total)}</span>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('notes', 'Notes')}</label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="input-field" />
      </div>

      {formError && <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{formError}</div>}

      <p className="text-xs text-gray-500">{L('containerHint', 'This records what we owe the supplier and changes no stock. Receiving the container is a separate step.')}</p>

      <div className="flex justify-end gap-2 pt-1">
        <button type="submit" disabled={saving} className="btn-primary px-4 py-2 text-sm flex items-center gap-1.5 disabled:opacity-60">
          {saving && <Loader2 size={14} className="animate-spin" />} {L('saveContainer', 'Save container order')}
        </button>
      </div>
    </form>
  );
}
