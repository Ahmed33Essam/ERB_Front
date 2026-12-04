import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, X, User, Mail, Phone, MapPin, Building2, FileText, CreditCard, AlertCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../lib/api';

export default function NewCustomer() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [form, setForm] = useState({
    name: '', company: '', email: '', phone: '', city: '', address: '',
    tin: '', creditLimitUsd: '', creditLimitKz: '', notes: '',
  });

  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState('');
  const [badFields, setBadFields] = useState([]);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  // Which input a backend message is about, so the error lands next to the field it belongs to.
  const fieldFor = (message) => {
    const m = String(message || '').toLowerCase();
    if (m.includes('name')) return 'name';
    if (m.includes('phone')) return 'phone';
    if (m.includes('city')) return 'city';
    if (m.includes('credit limit')) return 'creditLimitUsd';
    if (m.includes('opening balance')) return 'creditLimitUsd';
    return null;
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (saving) return;
    setServerError('');
    setBadFields([]);
    setSaving(true);
    try {
      // Only what the designed form collects. The API takes more (type, opening balance, code),
      // but nothing here invents a value for a field the screen does not show.
      const body = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
      };
      if (form.company.trim()) body.company = form.company.trim();
      if (form.email.trim()) body.email = form.email.trim();
      if (form.address.trim()) body.address = form.address.trim();
      if (form.tin.trim()) body.tin = form.tin.trim();
      if (form.notes.trim()) body.notes = form.notes.trim();
      if (form.creditLimitUsd !== '') body.creditLimitUsd = form.creditLimitUsd;
      if (form.creditLimitKz !== '') body.creditLimitKz = form.creditLimitKz;

      const res = await api.post('/customers', body);
      navigate('/customers', { state: { createdCustomer: (res.data && res.data.name) || body.name } });
    } catch (err) {
      const message = (err && err.message) || 'The customer could not be saved.';
      setServerError(message);
      const field = fieldFor(message);
      if (field) setBadFields([field]);
    } finally {
      setSaving(false);
    }
  };

  const fieldClass = (name, extra = '') => `input-field pl-9 ${extra} ${badFields.includes(name) ? 'border-red-400 ring-1 ring-red-200' : ''}`;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t.newCustomer}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{t.addNewCustomer}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => navigate('/customers')} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <X className="w-4 h-4" />
            {t.cancel}
          </button>
          <button type="submit" form="new-customer-form" disabled={saving} onClick={handleSubmit} className={`flex items-center gap-1.5 px-4 py-2 text-sm btn-primary ${saving ? 'opacity-70 cursor-wait' : ''}`}>
            <Save className="w-4 h-4" />
            {saving ? '...' : t.saveCustomer}
          </button>
        </div>
      </div>

      {serverError ? (
        <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{serverError}</span>
        </div>
      ) : null}

      <form id="new-customer-form" onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6 card-hover opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <h2 className="text-base font-semibold text-gray-900 mb-4">{t.basicInformation}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.customerName} *</label>
              <div className="relative group">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <input type="text" placeholder={t.fullName} value={form.name} onChange={update('name')} className={fieldClass('name')} required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.companyName}</label>
              <div className="relative group">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <input type="text" placeholder={t.companyName} value={form.company} onChange={update('company')} className="input-field pl-9" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.email}</label>
              <div className="relative group">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <input type="email" placeholder="email@example.com" value={form.email} onChange={update('email')} className="input-field pl-9" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.phone} *</label>
              <div className="relative group">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <input type="tel" placeholder="+244 9XX XXX XXX" value={form.phone} onChange={update('phone')} className={fieldClass('phone')} required />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 card-hover opacity-0 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <h2 className="text-base font-semibold text-gray-900 mb-4">{t.address}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.city} *</label>
              <div className="relative group">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <input type="text" placeholder={t.city} value={form.city} onChange={update('city')} className={fieldClass('city')} required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.address}</label>
              <div className="relative group">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <input type="text" placeholder={t.address} value={form.address} onChange={update('address')} className="input-field pl-9" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 card-hover opacity-0 animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <h2 className="text-base font-semibold text-gray-900 mb-4">{t.financialDetails}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.tinTaxNumber}</label>
              <div className="relative group">
                <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <input type="text" placeholder={t.tinTaxNumber} value={form.tin} onChange={update('tin')} className="input-field pl-9" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.creditLimitUsd}</label>
              <div className="relative group">
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <input type="text" placeholder="0.00" value={form.creditLimitUsd} onChange={update('creditLimitUsd')} className={fieldClass('creditLimitUsd')} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.creditLimitKz}</label>
              <div className="relative group">
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <input type="text" placeholder="0.00" value={form.creditLimitKz} onChange={update('creditLimitKz')} className="input-field pl-9" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 card-hover opacity-0 animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <h2 className="text-base font-semibold text-gray-900 mb-4">{t.notes}</h2>
          <textarea placeholder={t.notes} value={form.notes} onChange={update('notes')} rows={4} className="input-field resize-none" />
        </div>
      </form>
    </div>
  );
}
