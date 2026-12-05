import { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { api, errorText } from '../lib/api';

// Company settings: what prints on documents, when stock counts as low, and the zakat rate.
// Everyone can read them; only a Super Admin can change them, which is what the API enforces too.
const COMPANY_FIELDS = [
  { key: 'name', label: 'Company name', en: 'Company name' },
  { key: 'legalName', label: 'Legal name', en: 'Legal name' },
  { key: 'phone', label: 'Phone', en: 'Phone' },
  { key: 'email', label: 'Email', en: 'Email' },
  { key: 'address', label: 'Address', en: 'Address' },
  { key: 'city', label: 'City', en: 'City' },
  { key: 'country', label: 'Country', en: 'Country' },
  { key: 'taxId', label: 'Tax number', en: 'Tax number' },
  { key: 'logoUrl', label: 'Logo link', en: 'Logo link' },
];

export default function Settings() {
  const { t, lang } = useLanguage();
  const { user } = useAuth();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);
  const canEdit = user?.role === 'SUPER_ADMIN';

  const [company, setCompany] = useState({});
  const [invoiceFooter, setInvoiceFooter] = useState('');
  const [lowStockThreshold, setLowStockThreshold] = useState('');
  const [zakatRate, setZakatRate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await api.get('/settings');
        if (!alive) return;
        const d = res.data || {};
        setCompany(d.company || {});
        setInvoiceFooter(d.invoiceFooter || '');
        setLowStockThreshold(d.lowStockThreshold === undefined || d.lowStockThreshold === null ? '' : String(d.lowStockThreshold));
        setZakatRate(d.zakatConfigured ? String(d.zakatRate) : '');
      } catch (err) {
        if (alive) setError(errorText(err, lang));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [lang]);

  const save = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const body = { company, invoiceFooter };
      if (lowStockThreshold !== '') body.lowStockThreshold = Number(lowStockThreshold);
      body.zakatRate = zakatRate === '' ? null : Number(zakatRate);
      const res = await api.put('/settings', body);
      const d = res.data || {};
      setCompany(d.company || company);
      setToast(L('settingsSaved', 'Settings saved'));
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-10 flex items-center justify-center gap-2 text-sm text-gray-500"><Loader2 size={16} className="animate-spin" /> {L('loading', 'Loading…')}</div>;
  }

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="opacity-0 animate-slide-up">
        <h1 className="text-2xl font-bold text-gray-900">{L('settings', 'Settings')}</h1>
        <p className="text-sm text-gray-500 mt-0.5">{L('settingsSubtitle', 'Company details, document footer and stock alerts')}</p>
      </div>

      <form onSubmit={save} className="space-y-5">
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-gray-900">{L('company', 'Company')}</h2>
          <div className="grid grid-cols-2 gap-3">
            {COMPANY_FIELDS.map((f) => (
              <div key={f.key}>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{L(f.key, f.en)}</label>
                <input
                  type="text"
                  value={company[f.key] || ''}
                  onChange={(e) => setCompany((c) => ({ ...c, [f.key]: e.target.value }))}
                  disabled={!canEdit}
                  className="input-field disabled:bg-gray-50"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-gray-900">{L('documents', 'Documents')}</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('invoiceFooter', 'Invoice footer')}</label>
            <textarea value={invoiceFooter} onChange={(e) => setInvoiceFooter(e.target.value)} rows={2} disabled={!canEdit} className="input-field disabled:bg-gray-50" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-gray-900">{L('alerts', 'Stock alerts and zakat')}</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('lowStockThreshold', 'Low stock threshold (units)')}</label>
              <input type="number" min="0" step="1" value={lowStockThreshold} onChange={(e) => setLowStockThreshold(e.target.value)} disabled={!canEdit} className="input-field disabled:bg-gray-50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('zakatRate', 'Zakat rate (%)')}</label>
              <input type="number" min="0" max="100" step="0.01" value={zakatRate} onChange={(e) => setZakatRate(e.target.value)} disabled={!canEdit} className="input-field disabled:bg-gray-50" placeholder={L('notConfigured', 'Not configured')} />
            </div>
          </div>
        </div>

        {error && <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{error}</div>}

        {canEdit ? (
          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary px-4 py-2 text-sm flex items-center gap-1.5 disabled:opacity-60">
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} {L('saveSettings', 'Save settings')}
            </button>
          </div>
        ) : (
          <p className="text-sm text-gray-500">{L('settingsReadOnly', 'Only a Super Admin can change these settings.')}</p>
        )}
      </form>

      <Toast message={toast} show={!!toast} onClose={() => setToast('')} />
    </div>
  );
}
