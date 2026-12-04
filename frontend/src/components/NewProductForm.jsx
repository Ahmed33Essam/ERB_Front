import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';

// POST /api/products: name and SKU are required. Prices belong to the product's own currency,
// and opening stock is received into the default warehouse at the cost given here.
export default function NewProductForm({ onSaved }) {
  const { t, lang } = useLanguage();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);

  const [categories, setCategories] = useState([]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [form, setForm] = useState({
    name: '',
    sku: '',
    currency: 'USD',
    category: 'General',
    unit: '',
    cash: '',
    credit: '',
    wholesale: '',
    cost: '',
    minStock: '',
    openingStock: '',
    notes: '',
  });

  useEffect(() => {
    let alive = true;
    api.get('/products/categories')
      .then((res) => {
        if (!alive) return;
        const list = (res.data || []).map((x) => (typeof x === 'string' ? x : x && x.name)).filter(Boolean);
        setCategories(list);
      })
      .catch(() => { /* the category list is a convenience; the field still accepts General */ });
    return () => { alive = false; };
  }, []);

  const set = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const errs = {};
    if (!form.name.trim()) errs.name = L('nameNeeded', 'Enter the product name.');
    if (!form.sku.trim()) errs.sku = L('skuNeeded', 'Enter a SKU.');
    const cash = Number(form.cash) || 0;
    if (cash < 0) errs.cash = L('priceNegative', 'A price cannot be negative.');
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      await api.post('/products', {
        name: form.name.trim(),
        sku: form.sku.trim().toUpperCase(),
        currency: form.currency,
        category: form.category.trim() || 'General',
        unit: form.unit.trim(),
        prices: {
          cash,
          credit: form.credit === '' ? cash : Number(form.credit),
          wholesale: form.wholesale === '' ? cash : Number(form.wholesale),
        },
        cost: Number(form.cost) || 0,
        minStock: form.minStock === '' ? null : Number(form.minStock),
        openingStock: Number(form.openingStock) || 0,
        notes: form.notes.trim(),
      });
      onSaved();
    } catch (err) {
      setFormError(errorText(err, lang));
    } finally {
      setSaving(false);
    }
  };

  const text = (key, label, extra = {}) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      <input
        type={extra.type || 'text'}
        min={extra.type === 'number' ? '0' : undefined}
        step={extra.type === 'number' ? '0.01' : undefined}
        value={form[key]}
        onChange={(e) => set(key, e.target.value)}
        className={`input-field ${fieldErrors[key] ? 'border-red-400' : ''}`}
        placeholder={extra.placeholder || label}
      />
      {fieldErrors[key] && <p className="mt-1 text-xs text-red-600">{fieldErrors[key]}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {text('name', L('product', 'Product name'))}
        {text('sku', L('sku', 'SKU'), { placeholder: 'SKU-XXXX' })}
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('sellingCurrency', 'Selling currency')}</label>
          <select value={form.currency} onChange={(e) => set('currency', e.target.value)} className="input-field">
            <option value="USD">USD</option>
            <option value="Kz">Kz</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('category', 'Category')}</label>
          <input
            type="text"
            list="product-categories"
            value={form.category}
            onChange={(e) => set('category', e.target.value)}
            className="input-field"
            placeholder={L('category', 'Category')}
          />
          <datalist id="product-categories">
            {categories.map((c) => <option key={c} value={c} />)}
          </datalist>
        </div>
        {text('unit', L('unit', 'Unit'))}
      </div>

      <div className="grid grid-cols-3 gap-3">
        {text('cash', `${L('cashPrice', 'Cash price')} (${form.currency})`, { type: 'number', placeholder: '0.00' })}
        {text('credit', `${L('creditPrice', 'Credit price')} (${form.currency})`, { type: 'number', placeholder: '0.00' })}
        {text('wholesale', `${L('wholesalePrice', 'Wholesale price')} (${form.currency})`, { type: 'number', placeholder: '0.00' })}
      </div>

      <div className="grid grid-cols-3 gap-3">
        {text('cost', `${L('cost', 'Cost')} (${form.currency})`, { type: 'number', placeholder: '0.00' })}
        {text('minStock', L('minStock', 'Minimum stock'), { type: 'number', placeholder: '0' })}
        {text('openingStock', L('openingStock', 'Opening stock'), { type: 'number', placeholder: '0' })}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('notes', 'Notes')}</label>
        <textarea value={form.notes} onChange={(e) => set('notes', e.target.value)} rows={2} className="input-field" />
      </div>

      {formError && <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{formError}</div>}

      <div className="flex justify-end pt-1">
        <button type="submit" disabled={saving} className="btn-primary px-4 py-2 text-sm flex items-center gap-1.5 disabled:opacity-60">
          {saving && <Loader2 size={14} className="animate-spin" />} {L('saveProduct', 'Save product')}
        </button>
      </div>
    </form>
  );
}
