import { useCallback, useEffect, useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';

// The warehouses themselves: what each one holds, and where it is. The main warehouse is created by
// the system and cannot be switched off while other places hold stock.
export default function Warehouses() {
  const { t, lang } = useLanguage();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/warehouses');
      setRows((res.data || []).map((w) => ({
        ...w,
        valueText: [Number(w.stock?.value?.usd) ? `USD ${fmtAmount(w.stock.value.usd)}` : '', Number(w.stock?.value?.kz) ? `Kz ${fmtAmount(w.stock.value.kz)}` : ''].filter(Boolean).join(' · ') || '—',
      })));
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => { load(); }, [load]);

  const openNew = () => {
    setEditing(null); setName(''); setLocation(''); setNotes(''); setFormError(''); setModal(true);
  };
  const openEdit = (w) => {
    setEditing(w); setName(w.name || ''); setLocation(w.location || ''); setNotes(w.notes || ''); setFormError(''); setModal(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!name.trim()) { setFormError(L('warehouseNameRequired', 'Enter the warehouse name.')); return; }
    setSaving(true);
    try {
      const body = { name: name.trim(), location: location.trim(), notes: notes.trim() };
      const res = editing ? await api.put(`/warehouses/${editing.id}`, body) : await api.post('/warehouses', body);
      const label = res?.data?.code ? `${res.data.code} — ${res.data.name}` : name.trim();
      setModal(false);
      setToast(`${label} — ${L('saved', 'saved')}`);
      load();
    } catch (err) {
      setFormError(errorText(err, lang));
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (w) => {
    try {
      await api.patch(`/warehouses/${w.id}/status`, { isActive: !w.isActive });
      setToast(`${w.name} — ${w.isActive ? L('switchedOff', 'switched off') : L('switchedOn', 'switched on')}`);
      load();
    } catch (err) {
      setToast(errorText(err, lang));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-gray-900">{L('warehouses', 'Warehouses')}</h1>
          <button onClick={load} title={L('refresh', 'Refresh')} className="text-gray-400 hover:text-teal-600 transition-colors">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
        <button onClick={openNew} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
          <Plus className="w-4 h-4" />
          {L('newWarehouse', 'New warehouse')}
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
                {[L('code', 'Code'), L('warehouse', 'Warehouse'), L('location', 'Location'), L('items', 'Items'), L('available', 'Available'), L('damaged', 'Damaged'), L('valueAtCost', 'Value at cost'), L('status', 'Status')].map((h) => (
                  <th key={h} className="py-3 px-4 text-left font-medium text-gray-500 whitespace-nowrap">{h}</th>
                ))}
                <th className="py-3 px-4" />
              </tr>
            </thead>
            <tbody>
              {rows.map((w) => (
                <tr key={w.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/60">
                  <td className="py-3 px-4 font-medium text-teal-600 whitespace-nowrap">{w.code}{w.isDefault ? ` · ${L('main', 'main')}` : ''}</td>
                  <td className="py-3 px-4 text-gray-800">{w.name}</td>
                  <td className="py-3 px-4 text-gray-600">{w.location || '—'}</td>
                  <td className="py-3 px-4 text-gray-700 tabular-nums">{w.stock ? w.stock.items : '—'}</td>
                  <td className="py-3 px-4 text-gray-700 tabular-nums">{w.stock ? fmtAmount(w.stock.available) : '—'}</td>
                  <td className="py-3 px-4 text-gray-700 tabular-nums">{w.stock ? fmtAmount(w.stock.damaged) : '—'}</td>
                  <td className="py-3 px-4 text-gray-700 tabular-nums whitespace-nowrap">{w.valueText}</td>
                  <td className="py-3 px-4">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${w.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>
                      {w.isActive ? L('active', 'Active') : L('inactive', 'Inactive')}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap"><div className="flex items-center justify-end gap-3">
                    <button onClick={() => openEdit(w)} className="text-xs font-medium text-teal-600 hover:text-teal-700">{L('edit', 'Edit')}</button>
                    {!w.isDefault && (
                      <button onClick={() => toggle(w)} className={`text-xs font-medium ${w.isActive ? 'text-red-600 hover:text-red-700' : 'text-gray-600 hover:text-gray-800'}`}>
                        {w.isActive ? L('switchOff', 'Switch off') : L('switchOn', 'Switch on')}
                      </button>
                    )}
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? `${L('edit', 'Edit')} ${editing.name}` : L('newWarehouse', 'New warehouse')} footer={false}>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('warehouse', 'Warehouse')} *</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('location', 'Location')}</label>
            <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('notes', 'Notes')}</label>
            <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} className="input-field" />
          </div>
          {formError && <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{formError}</div>}
          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary px-4 py-2 text-sm disabled:opacity-60">{L('save', 'Save')}</button>
          </div>
        </form>
      </Modal>

      <Toast message={toast} show={!!toast} onClose={() => setToast('')} />
    </div>
  );
}
