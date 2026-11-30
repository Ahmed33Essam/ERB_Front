import { Plus, Download, Ship } from 'lucide-react';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';

const containers = [
  { id: 1, ref: 'CNT-2026-001', supplier: 'China Electronics Ltd.', departure: '2026-10-15', arrival: '2026-11-20', items: 450, totalCost: 'USD 85,000.00', status: 'Arrived' },
  { id: 2, ref: 'CNT-2026-002', supplier: 'Shenzhen Digital Co.', departure: '2026-11-01', arrival: '2026-12-05', items: 320, totalCost: 'USD 62,400.00', status: 'In Transit' },
  { id: 3, ref: 'CNT-2026-003', supplier: 'Dubai Tech Trading', departure: '2026-11-10', arrival: '2026-11-25', items: 180, totalCost: 'USD 34,500.00', status: 'Cleared' },
  { id: 4, ref: 'CNT-2026-004', supplier: 'Yiwu Market Direct', departure: '2026-11-15', arrival: '2026-12-20', items: 600, totalCost: 'USD 45,000.00', status: 'In Transit' },
  { id: 5, ref: 'CNT-2026-005', supplier: 'Istanbul Wholesale', departure: '2026-10-28', arrival: '2026-11-18', items: 220, totalCost: 'USD 28,600.00', status: 'Cleared' },
  { id: 6, ref: 'CNT-2026-006', supplier: 'Mumbai Accessories', departure: '2026-11-20', arrival: '2026-12-25', items: 500, totalCost: 'USD 15,000.00', status: 'In Transit' },
  { id: 7, ref: 'CNT-2026-007', supplier: 'China Electronics Ltd.', departure: '2026-09-15', arrival: '2026-10-20', items: 380, totalCost: 'USD 72,000.00', status: 'Cleared' },
  { id: 8, ref: 'CNT-2026-008', supplier: 'Lagos Components', departure: '2026-11-05', arrival: '2026-11-28', items: 150, totalCost: 'USD 18,500.00', status: 'Arrived' },
];

const columns = [
  {
    header: 'Reference',
    accessor: 'ref',
    render: (row) => (
      <div className="flex items-center gap-2">
        <Ship className="w-4 h-4 text-teal-500" />
        <span className="font-medium text-teal-600">{row.ref}</span>
      </div>
    ),
  },
  { header: 'Supplier', accessor: 'supplier' },
  { header: 'Departure', accessor: 'departure' },
  { header: 'Est. Arrival', accessor: 'arrival' },
  { header: 'Items', accessor: 'items', align: 'right' },
  { header: 'Total Cost', accessor: 'totalCost', align: 'right' },
  {
    header: 'Status',
    accessor: 'status',
    render: (row) => <StatusBadge status={row.status} />,
  },
];

export default function PurchasingContainers() {
  const inTransit = containers.filter(c => c.status === 'In Transit').length;
  const arrived = containers.filter(c => c.status === 'Arrived').length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Purchasing & Containers</h1>
          <p className="text-sm text-gray-500 mt-0.5">{containers.length} containers &middot; {inTransit} in transit &middot; {arrived} arrived</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Download className="w-4 h-4" />
            Export
          </button>
          <button className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" />
            New Container
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        {[
          { label: 'Total Containers', value: containers.length, icon: '📦' },
          { label: 'In Transit', value: inTransit, icon: '🚢' },
          { label: 'Arrived', value: arrived, icon: '✅' },
          { label: 'Total Value', value: 'USD 361,000', icon: '💰' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
            <div className="text-sm text-gray-500 mb-1">{s.label}</div>
            <div className="text-xl font-bold text-gray-900">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <DataTable
          columns={columns}
          data={containers}
          searchPlaceholder="Search containers..."
        />
      </div>
    </div>
  );
}
