import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Download, Upload, ChevronRight } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import { exportToCSV } from '../utils/exportCSV';

const customers = [
  { id: 1, name: '[Customer name 1]', type: 'Cash', whatsapp: '+244 923 456 789', balanceUsd: 2000.00, balanceKz: 531000, lastActivity: '2026-11-28' },
  { id: 2, name: '[Customer name 2]', type: 'Credit', whatsapp: '+244 912 345 678', balanceUsd: 5400.00, balanceKz: 1200000, lastActivity: '2026-11-27' },
  { id: 3, name: '[Customer name 3]', type: 'Wholesale', whatsapp: '+244 934 567 890', balanceUsd: 0, balanceKz: 0, lastActivity: '2026-11-27' },
  { id: 4, name: '[Customer name 4]', type: 'Cash', whatsapp: '+244 945 678 901', balanceUsd: 1250.00, balanceKz: 350000, lastActivity: '2026-11-26' },
  { id: 5, name: '[Customer name 5]', type: 'Credit', whatsapp: '+244 956 789 012', balanceUsd: 8100.00, balanceKz: 0, lastActivity: '2026-11-25' },
  { id: 6, name: '[Customer name 6]', type: 'Wholesale', whatsapp: '+244 967 890 123', balanceUsd: 0, balanceKz: 2100000, lastActivity: '2026-11-24' },
];

const typeBadge = {
  Cash: 'bg-emerald-50 text-emerald-700',
  Credit: 'bg-amber-50 text-amber-700',
  Wholesale: 'bg-blue-50 text-blue-700',
};

export default function Customers() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [toast, setToast] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [balanceFilter, setBalanceFilter] = useState('All');

  let filtered = customers;
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(c => c.name.toLowerCase().includes(q) || c.whatsapp.includes(q));
  }
  if (typeFilter !== 'All') filtered = filtered.filter(c => c.type === typeFilter);
  if (balanceFilter === 'With') filtered = filtered.filter(c => c.balanceUsd > 0 || c.balanceKz > 0);
  else if (balanceFilter === 'Zero') filtered = filtered.filter(c => c.balanceUsd === 0 && c.balanceKz === 0);

  const columns = [
    { header: t.customer, accessor: 'name' },
    { header: t.customerType, accessor: 'type' },
    { header: t.whatsapp, accessor: 'whatsapp' },
    { header: t.balanceUsd, accessor: 'balanceUsd' },
    { header: t.balanceKz, accessor: 'balanceKz' },
    { header: t.lastActivity, accessor: 'lastActivity' },
  ];

  const handleExport = () => {
    exportToCSV(customers, columns, 'customers');
    setToast(t.exportSuccess);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">{t.customers}</h1>
          <span className="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-0.5">{t.sampleData}</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setToast(t.importSuccess)} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Upload className="w-4 h-4" />
            {t.import}
          </button>
          <button onClick={handleExport} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Download className="w-4 h-4" />
            Excel
          </button>
          <button onClick={() => navigate('/customers/new')} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" />
            {t.newCustomer}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.customers}</div>
          <div className="text-2xl font-bold text-gray-900">186</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">USD</span>
            {t.balanceUsd}
          </div>
          <div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">USD</span>16,900.00</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover border-l-2 border-l-teal-400">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">Kz</span>
            {t.balanceKz}
          </div>
          <div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span>4,181,000</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.activeCustomers}</div>
          <div className="text-2xl font-bold text-gray-900">172</div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.search}</label>
            <input type="text" placeholder={t.searchCustomers} value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.customerType}</label>
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="input-field">
              <option value="All">{t.all}</option>
              <option value="Cash">{t.cash}</option>
              <option value="Credit">{t.credit}</option>
              <option value="Wholesale">{t.wholesale}</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.balanceUsd}</label>
            <select value={balanceFilter} onChange={e => setBalanceFilter(e.target.value)} className="input-field">
              <option value="All">{t.all}</option>
              <option value="With">With balance</option>
              <option value="Zero">Zero balance</option>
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
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.customer}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.customerType}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.whatsapp}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.balanceUsd}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.balanceKz}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.lastActivity}</th>
              <th className="w-10"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr key={c.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors cursor-pointer" onClick={() => navigate('/customers/new')}>
                <td className="py-3 px-4">
                  <span className="text-teal-600 font-medium">{c.name}</span>
                </td>
                <td className="py-3 px-4">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeBadge[c.type]}`}>{c.type}</span>
                </td>
                <td className="py-3 px-4 text-gray-600">{c.whatsapp}</td>
                <td className="text-right py-3 px-4 tabular-nums font-medium text-gray-900">
                  <span className="text-xs text-gray-400 mr-1">USD</span>{c.balanceUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td className="text-right py-3 px-4 tabular-nums font-medium text-gray-900">
                  <span className="text-xs text-gray-400 mr-1">Kz</span>{c.balanceKz.toLocaleString()}
                </td>
                <td className="py-3 px-4 text-gray-500">{c.lastActivity}</td>
                <td className="py-3 px-2"><ChevronRight className="w-4 h-4 text-gray-300" /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 text-sm text-gray-500">
          <span>{t.showing} 1–{filtered.length} {t.of} 186</span>
          <div className="flex items-center gap-1">
            <button className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500">{t.prev}</button>
            <button className="px-3 py-1 rounded-lg bg-navy-900 text-white font-medium">1</button>
            <button className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500">2</button>
            <button className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500">{t.next}</button>
          </div>
        </div>
      </div>

      <Toast message={toast} show={!!toast} onClose={() => setToast('')} />
    </div>
  );
}
