import { useState } from 'react';
import { Plus, Download, Ship, Package } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import { exportToCSV } from '../utils/exportCSV';

const orders = [
  { id: 1, ref: 'PO-0001', date: '2026-11-28', supplier: '[Supplier name 1]', type: 'Container', status: 'In Transit', totalUsd: 85000.00, totalKz: 0, items: 450 },
  { id: 2, ref: 'PO-0002', date: '2026-11-25', supplier: '[Supplier name 2]', type: 'Container', status: 'Arrived', totalUsd: 62400.00, totalKz: 0, items: 320 },
  { id: 3, ref: 'PO-0003', date: '2026-11-22', supplier: '[Supplier name 3]', type: 'Receipt', status: 'Received', totalUsd: 34500.00, totalKz: 0, items: 180 },
  { id: 4, ref: 'PO-0004', date: '2026-11-20', supplier: '[Supplier name 4]', type: 'Local', status: 'Received', totalUsd: 0, totalKz: 2500000, items: 60 },
  { id: 5, ref: 'PO-0005', date: '2026-11-18', supplier: '[Supplier name 5]', type: 'Container', status: 'In Transit', totalUsd: 45000.00, totalKz: 0, items: 600 },
  { id: 6, ref: 'PO-0006', date: '2026-11-15', supplier: '[Supplier name 6]', type: 'Local', status: 'Received', totalUsd: 0, totalKz: 850000, items: 35 },
];

const typeBadge = {
  Container: 'bg-blue-50 text-blue-700',
  Receipt: 'bg-teal-50 text-teal-700',
  Local: 'bg-purple-50 text-purple-700',
};

const statusBadge = {
  'In Transit': 'bg-amber-50 text-amber-700',
  Arrived: 'bg-teal-50 text-teal-700',
  Received: 'bg-emerald-50 text-emerald-700',
};

export default function PurchasingContainers() {
  const [tab, setTab] = useState('all');
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const { t } = useLanguage();

  const filtered = tab === 'all' ? orders : orders.filter(o => o.type.toLowerCase() === tab.toLowerCase() || (tab === 'container' && o.type === 'Container') || (tab === 'receipt' && o.type === 'Receipt') || (tab === 'local' && o.type === 'Local'));

  const columns = [
    { header: t.reference, accessor: 'ref' },
    { header: t.date, accessor: 'date' },
    { header: t.supplier, accessor: 'supplier' },
    { header: t.type, accessor: 'type' },
    { header: t.status, accessor: 'status' },
    { header: t.totalUsdCol, accessor: 'totalUsd' },
    { header: t.totalKzCol, accessor: 'totalKz' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">{t.purchasingContainers}</h1>
          <span className="text-xs text-gray-400 border border-dashed border-gray-300 rounded px-2 py-0.5">{t.sampleData}</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => { exportToCSV(orders, columns, 'purchasing'); setToast(true); }} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Download className="w-4 h-4" />
            Excel
          </button>
          <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" />
            {t.newContainer}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.totalContainers}</div>
          <div className="text-2xl font-bold text-gray-900">{orders.length}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.inTransit}</div>
          <div className="text-2xl font-bold text-amber-600">{orders.filter(o => o.status === 'In Transit').length}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.arrived}</div>
          <div className="text-2xl font-bold text-teal-600">{orders.filter(o => o.status === 'Arrived').length}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.totalValue}</div>
          <div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">USD</span>226,900</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5 w-fit opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        {[
          { key: 'all', label: t.all },
          { key: 'container', label: t.containerOrders },
          { key: 'receipt', label: t.receipts },
          { key: 'local', label: t.local },
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setTab(f.key)}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all duration-200 ${tab === f.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50/50">
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.reference}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.date}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.supplier}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.type}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.status}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.totalUsdCol}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.totalKzCol}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.items}</th>
              <th className="w-24"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(o => (
              <tr key={o.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    <Ship className="w-4 h-4 text-teal-500" />
                    <span className="text-teal-600 font-medium">{o.ref}</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-gray-600">{o.date}</td>
                <td className="py-3 px-4 text-gray-700">{o.supplier}</td>
                <td className="py-3 px-4">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeBadge[o.type]}`}>{o.type}</span>
                </td>
                <td className="py-3 px-4">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusBadge[o.status]}`}>{o.status}</span>
                </td>
                <td className="text-right py-3 px-4 tabular-nums text-gray-600">
                  {o.totalUsd > 0 ? <><span className="text-xs text-gray-400 mr-1">USD</span>{o.totalUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}</> : <span className="text-gray-300">&mdash;</span>}
                </td>
                <td className="text-right py-3 px-4 tabular-nums text-gray-600">
                  {o.totalKz > 0 ? <><span className="text-xs text-gray-400 mr-1">Kz</span>{o.totalKz.toLocaleString()}</> : <span className="text-gray-300">&mdash;</span>}
                </td>
                <td className="text-right py-3 px-4 tabular-nums text-gray-600">{o.items}</td>
                <td className="py-3 px-4">
                  {o.status === 'Arrived' && (
                    <button className="text-xs font-medium text-teal-600 border border-teal-200 rounded-lg px-3 py-1 hover:bg-teal-50 transition-all">
                      {t.receive}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 text-sm text-gray-500">
          <span>{t.showing} 1–{filtered.length} {t.of} {orders.length}</span>
          <div className="flex items-center gap-1">
            <button className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500">{t.prev}</button>
            <button className="px-3 py-1 rounded-lg bg-navy-900 text-white font-medium">1</button>
            <button className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500">{t.next}</button>
          </div>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={t.newContainer}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.supplier} *</label>
            <select className="input-field">
              <option>[Supplier name 1]</option>
              <option>[Supplier name 2]</option>
              <option>[Supplier name 3]</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.type}</label>
              <select className="input-field">
                <option>Container</option>
                <option>Receipt</option>
                <option>Local</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.totalCost}</label>
              <input type="text" placeholder="USD 0.00" className="input-field" />
            </div>
          </div>
          <p className="text-xs text-gray-400 italic">{t.formComingSoon}</p>
        </div>
      </Modal>

      <Toast message={t.exportSuccess} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}
