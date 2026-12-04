import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText, getStoredUser } from '../lib/api';
import { fmtAmount } from '../lib/money';

// A worker transfer is one product leaving the main warehouse for a customer's worker. It is
// created as Pending with no stock effect; completing it is what takes the stock and raises a
// credit invoice, and that happens from the list, not here.
const today = () => new Date().toISOString().slice(0, 10);

export default function NewWorkerTransferForm({ onSaved }) {
  const { t, lang } = useLanguage();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);
  const user = getStoredUser() || {};
  const canSetPrice = ['SUPER_ADMIN', 'MANAGER'].includes(user.role);

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [customerId, setCustomerId] = useState('');
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [unitPrice, setUnitPrice] = useState('');
  const [date, setDate] = useState(today());
  const [notes, setNotes] = useState('');

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [c, p] = await Promise.all([api.get('/customers'), api.get('/products')]);
        if (!alive) return;
        setCustomers(c.data || []);
        setProducts(p.data || []);
      } catch (err) {
        if (alive) setLoadError(errorText(err, lang));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [lang]);

  const product = useMemo(() => products.find((p) => p.id === productId) || null, [products, productId]);

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const errs = {};
    if (!customerId) errs.customer = L('chooseCustomer', 'Choose the customer.');
    if (!productId) errs.product = L('chooseProduct', 'Choose the product.');
    if (!(Number(quantity) > 0)) errs.quantity = L('quantityPositive', 'The quantity must be more than zero.');
    if (product && Number(quantity) > Number(product.stock)) errs.quantity = L('notEnoughStock', 'The main warehouse does not hold that much.');
    if (unitPrice !== '' && !(Number(unitPrice) > 0)) errs.unitPrice = L('pricePositive', 'The price must be more than zero, or left empty.');
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      const body = { customerId, productId, quantity: Number(quantity), date, notes };
      if (canSetPrice && unitPrice !== '') body.unitPrice = Number(unitPrice);
      const res = await api.post('/transfers', body);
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

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('product', 'Product')}</label>
        <select value={productId} onChange={(e) => setProductId(e.target.value)} className={`input-field ${fieldErrors.product ? 'border-red-400' : ''}`}>
          <option value="">{L('chooseProduct', 'Choose a product')}</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>{p.name} ({p.sku}) · {fmtAmount(p.stock)} {L('inStock', 'in stock')}</option>
          ))}
        </select>
        {fieldErrors.product && <p className="mt-1 text-xs text-red-600">{fieldErrors.product}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('quantity', 'Quantity')}</label>
          <input type="number" min="0" step="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} className={`input-field ${fieldErrors.quantity ? 'border-red-400' : ''}`} />
          {fieldErrors.quantity
            ? <p className="mt-1 text-xs text-red-600">{fieldErrors.quantity}</p>
            : product ? <p className="mt-1 text-xs text-gray-500">{L('available', 'Available')}: {fmtAmount(product.stock)}</p> : null}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            {L('unitPrice', 'Unit price')} {product ? `(${product.currency})` : ''}
          </label>
          <input
            type="number" min="0" step="0.01" value={unitPrice}
            onChange={(e) => setUnitPrice(e.target.value)}
            disabled={!canSetPrice}
            className={`input-field ${fieldErrors.unitPrice ? 'border-red-400' : ''} ${!canSetPrice ? 'bg-gray-50 text-gray-400' : ''}`}
            placeholder={canSetPrice ? L('priceOptional', 'Optional') : L('priceFromCustomer', 'From the customer price list')}
          />
          {fieldErrors.unitPrice
            ? <p className="mt-1 text-xs text-red-600">{fieldErrors.unitPrice}</p>
            : <p className="mt-1 text-xs text-gray-500">{canSetPrice ? L('priceHint', 'Leave empty to use the customer\'s price list.') : L('priceLocked', 'Only a manager can set a price here.')}</p>}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('notes', 'Notes')}</label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="input-field" />
      </div>

      {formError && <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{formError}</div>}

      <p className="text-xs text-gray-500">{L('pendingHint', 'This creates a pending transfer. Completing it takes the stock and raises the credit invoice.')}</p>

      <div className="flex justify-end gap-2 pt-1">
        <button type="submit" disabled={saving} className="btn-primary px-4 py-2 text-sm flex items-center gap-1.5 disabled:opacity-60">
          {saving && <Loader2 size={14} className="animate-spin" />} {L('saveTransfer', 'Save transfer')}
        </button>
      </div>
    </form>
  );
}
