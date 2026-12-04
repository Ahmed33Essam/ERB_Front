import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, X, User, Mail, Phone, MapPin, Building2, FileText, CreditCard } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function NewCustomer() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [form, setForm] = useState({
    name: '', company: '', email: '', phone: '', city: '', address: '',
    tin: '', creditLimitUsd: '', creditLimitKz: '', notes: '',
  });

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate('/customers');
  };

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
          <button onClick={handleSubmit} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Save className="w-4 h-4" />
            {t.saveCustomer}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6 card-hover opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <h2 className="text-base font-semibold text-gray-900 mb-4">{t.basicInformation}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.customerName} *</label>
              <div className="relative group">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <input type="text" placeholder={t.fullName} value={form.name} onChange={update('name')} className="input-field pl-9" required />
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
                <input type="tel" placeholder="+244 9XX XXX XXX" value={form.phone} onChange={update('phone')} className="input-field pl-9" required />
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
                <input type="text" placeholder={t.city} value={form.city} onChange={update('city')} className="input-field pl-9" required />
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
                <input type="text" placeholder="0.00" value={form.creditLimitUsd} onChange={update('creditLimitUsd')} className="input-field pl-9" />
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
