import { useState } from 'react';
import { Plus, Download, ChevronRight } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import { exportToCSV } from '../utils/exportCSV';

const suppliers = [
  { id: 1, name: '[Supplier name 1]', type: 'External', currency: 'USD', phone: '+86 20 8765 4321', weOwe: 45000.00, lastActivity: '2026-11-28' },
  { id: 2, name: '[Supplier name 2]', type: 'External', currency: 'USD', phone: '+971 4 567 8901', weOwe: 12500.00, lastActivity: '2026-11-27' },
  { id: 3, name: '[Supplier name 3]', type: 'External', currency: 'USD', phone: '+90 212 345 6789', weOwe: 8200.00, lastActivity: '2026-11-26' },
  { id: 4, name: '[Supplier name 4]', type: 'Local', currency: 'Kz', phone: '+244 923 111 222', weOwe: 2500000, lastActivity: '2026-11-25' },
  { id: 5, name: '[Supplier name 5]', type: 'External', currency: 'USD', phone: '+91 22 2345 6789', weOwe: 3400.00, lastActivity: '2026-11-24' },
  { id: 6, name: '[Supplier name 6]', type: 'Local', currency: 'Kz', phone: '+244 912 333 444', weOwe: 850000, lastActivity: '2026-11-23' },
];

const typeBadge = {
  Local: 'bg-teal-50 text-teal-700',
  External: 'bg-purple-50 text-purple-700',
};

export default function Suppliers() {
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const { t } = useLanguage();

  let filtered = suppliers;
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(s => s.name.toLowerCase().includes(q) || s.phone.includes(q));
  }
  if (typeFilter !== 'All') filtered = filtered.filter(s => s.type === typeFilter);

  const columns = [
    { header: t.supplier, accessor: 'name' },
    { header: t.supplierType, accessor: 'type' },
    { header: t.currency, accessor: 'currency' },
    { header: t.phone, accessor: 'phone' },
    { header: t.weOwe, accessor: 'weOwe' },
    { header: t.lastActivity, accessor: 'lastActivity' },
  ];

  const handleExport = () => {
    exportToCSV(suppliers, columns, 'suppliers');
    setToast(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">{t.suppliers}</h1>
          <span className="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-0.5">{t.sampleData}</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Download className="w-4 h-4" />
            Excel
          </button>
          <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" />
            {t.newSupplier}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.suppliers}</div>
          <div className="text-2xl font-bold text-gray-900">42</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">USD</span>
            {t.weOwe}
          </div>
          <div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">USD</span>69,100.00</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover border-l-2 border-l-teal-400">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">Kz</span>
            {t.weOwe}
          </div>
          <div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span>3,350,000</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.local} / {t.external}</div>
          <div className="text-2xl font-bold text-gray-900">12 / 30</div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.search}</label>
            <input type="text" placeholder={t.searchSuppliers} value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.supplierType}</label>
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="input-field">
              <option value="All">{t.all}</option>
              <option value="Local">{t.local}</option>
              <option value="External">{t.external}</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.currency}</label>
            <select className="input-field">
              <option>{t.all}</option>
              <option>USD</option>
              <option>Kz</option>
            </select>
          </div>
          <button className="px-6 py-2.5 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            {t.apply}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50/50">
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.supplier}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.supplierType}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.currency}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.phone}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.weOwe}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.lastActivity}</th>
              <th className="w-10"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(s => (
              <tr key={s.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors cursor-pointer">
                <td className="py-3 px-4">
                  <span className="text-teal-600 font-medium">{s.name}</span>
                </td>
                <td className="py-3 px-4">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeBadge[s.type]}`}>{s.type}</span>
                </td>
                <td className="py-3 px-4">
                  <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${s.currency === 'USD' ? 'bg-gray-100 text-gray-600' : 'bg-teal-50 text-teal-700'}`}>{s.currency}</span>
                </td>
                <td className="py-3 px-4 text-gray-600">{s.phone}</td>
                <td className="text-right py-3 px-4 tabular-nums font-medium text-gray-900">
                  <span className="text-xs text-gray-400 mr-1">{s.currency}</span>{s.weOwe.toLocaleString('en-US', s.currency === 'USD' ? { minimumFractionDigits: 2 } : {})}
                </td>
                <td className="py-3 px-4 text-gray-500">{s.lastActivity}</td>
                <td className="py-3 px-2"><ChevronRight className="w-4 h-4 text-gray-300" /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 text-sm text-gray-500">
          <span>{t.showing} 1–{filtered.length} {t.of} 42</span>
          <div className="flex items-center gap-1">
            <button className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500">{t.prev}</button>
            <button className="px-3 py-1 rounded-lg bg-navy-900 text-white font-medium">1</button>
            <button className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500">2</button>
            <button className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500">{t.next}</button>
          </div>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={t.newSupplier}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.supplier} *</label>
            <input type="text" placeholder={t.fullName} className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.supplierType}</label>
              <select className="input-field">
                <option>{t.local}</option>
                <option>{t.external}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.currency}</label>
              <select className="input-field">
                <option>USD</option>
                <option>Kz</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.phone}</label>
            <input type="tel" placeholder="+XXX XXX XXXX" className="input-field" />
          </div>
          <p className="text-xs text-gray-400 italic">{t.formComingSoon}</p>
        </div>
      </Modal>

      <Toast message={t.exportSuccess} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}
