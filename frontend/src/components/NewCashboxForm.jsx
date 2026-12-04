import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';

// A cashbox holds one currency. The opening balance is booked as a movement, so the box never
// starts with money that has no record behind it.
export default function NewCashboxForm({ onSaved }) {
  const { t, lang } = useLanguage();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);

  const [name, setName] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [openingBalance, setOpeningBalance] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const errs = {};
    if (!name.trim()) errs.name = L('cashboxNameRequired', 'Give the cashbox a name.');
    if (openingBalance !== '' && !(Number(openingBalance) >= 0)) errs.openingBalance = L('openingBalanceInvalid', 'The opening balance must be zero or more.');
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      const res = await api.post('/cashboxes', {
        name: name.trim(),
        currency,
        openingBalance: openingBalance === '' ? 0 : Number(openingBalance),
      });
      if (onSaved) onSaved(res);
    } catch (err) {
      setFormError(errorText(err, lang));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('name', 'Name')}</label>
        <input value={name} onChange={(e) => setName(e.target.value)} className={`input-field ${fieldErrors.name ? 'border-red-400' : ''}`} placeholder={L('cashboxNamePlaceholder', 'Main cash, Bank account…')} />
        {fieldErrors.name && <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('currency', 'Currency')}</label>
          <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="input-field">
            <option value="USD">USD</option>
            <option value="Kz">Kz</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            {L('openingBalance', 'Opening balance')} {currency}
          </label>
          <input type="number" min="0" step="0.01" value={openingBalance} onChange={(e) => setOpeningBalance(e.target.value)} className={`input-field ${fieldErrors.openingBalance ? 'border-red-400' : ''}`} placeholder="0" />
          {fieldErrors.openingBalance
            ? <p className="mt-1 text-xs text-red-600">{fieldErrors.openingBalance}</p>
            : <p className="mt-1 text-xs text-gray-500">{L('openingHint', 'Counted money already in the box. It is booked as a movement.')}</p>}
        </div>
      </div>

      {formError && <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{formError}</div>}

      <div className="flex justify-end gap-2 pt-1">
        <button type="submit" disabled={saving} className="btn-primary px-4 py-2 text-sm flex items-center gap-1.5 disabled:opacity-60">
          {saving && <Loader2 size={14} className="animate-spin" />} {L('saveCashbox', 'Save cashbox')}
        </button>
      </div>
    </form>
  );
}
