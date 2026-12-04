import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';

// POST /api/suppliers: the name is the only required field; the type decides the usual currency.
export default function NewSupplierForm({ onSaved }) {
  const { t, lang } = useLanguage();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [form, setForm] = useState({
    name: '',
    type: 'LOCAL',
    defaultCurrency: 'Kz',
    city: '',
    phone: '',
    email: '',
    taxNumber: '',
    contactPerson: '',
    address: '',
    notes: '',
  });

  const set = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    // Editing a field clears its own error; the rest wait for the next save.
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const changeType = (value) => {
    setForm((prev) => ({ ...prev, type: value, defaultCurrency: value === 'EXTERNAL' ? 'USD' : 'Kz' }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const errs = {};
    if (!form.name.trim()) errs.name = L('nameNeeded', 'Enter the supplier name.');
    if (form.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) errs.email = L('emailInvalid', 'That email address does not look right.');
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      await api.post('/suppliers', {
        name: form.name.trim(),
        type: form.type,
        defaultCurrency: form.defaultCurrency,
        city: form.city.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        taxNumber: form.taxNumber.trim(),
        contactPerson: form.contactPerson.trim(),
        address: form.address.trim(),
        notes: form.notes.trim(),
      });
      onSaved();
    } catch (err) {
      setFormError(errorText(err, lang));
    } finally {
      setSaving(false);
    }
  };

  const field = (key, label, extra = {}) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      <input
        type={extra.type || 'text'}
        value={form[key]}
        onChange={(e) => set(key, e.target.value)}
        className={`input-field ${fieldErrors[key] ? 'border-red-400' : ''}`}
        placeholder={label}
      />
      {fieldErrors[key] && <p className="mt-1 text-xs text-red-600">{fieldErrors[key]}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {field('name', L('supplierName', 'Supplier name'))}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('type', 'Type')}</label>
          <select value={form.type} onChange={(e) => changeType(e.target.value)} className="input-field">
            <option value="LOCAL">{L('local', 'Local')}</option>
            <option value="EXTERNAL">{L('external', 'External')}</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {field('phone', L('phone', 'Phone'))}
        {field('city', L('city', 'City'))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {field('email', L('email', 'Email'), { type: 'email' })}
        {field('contactPerson', L('contactPerson', 'Contact person'))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {field('taxNumber', L('taxNumber', 'Tax number'))}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('defaultCurrency', 'Default currency')}</label>
          <select value={form.defaultCurrency} onChange={(e) => set('defaultCurrency', e.target.value)} className="input-field">
            <option value="Kz">Kz</option>
            <option value="USD">USD</option>
          </select>
        </div>
      </div>

      {field('address', L('address', 'Address'))}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('notes', 'Notes')}</label>
        <textarea value={form.notes} onChange={(e) => set('notes', e.target.value)} rows={2} className="input-field" />
      </div>

      {formError && <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{formError}</div>}

      <div className="flex justify-end pt-1">
        <button type="submit" disabled={saving} className="btn-primary px-4 py-2 text-sm flex items-center gap-1.5 disabled:opacity-60">
          {saving && <Loader2 size={14} className="animate-spin" />} {L('saveSupplier', 'Save supplier')}
        </button>
      </div>
    </form>
  );
}
