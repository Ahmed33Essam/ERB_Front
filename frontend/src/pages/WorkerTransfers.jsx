import { Plus, Download } from 'lucide-react';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';

const transfers = [
  { id: 1, ref: 'TRF-001', from: 'Main Warehouse', to: 'Worker A - Luanda', product: 'Samsung Galaxy A54', qty: 20, date: '2026-11-28', status: 'Completed' },
  { id: 2, ref: 'TRF-002', from: 'Main Warehouse', to: 'Worker B - Benguela', product: 'iPhone 15 Pro Max', qty: 5, date: '2026-11-27', status: 'Completed' },
  { id: 3, ref: 'TRF-003', from: 'Worker A - Luanda', to: 'Worker C - Cabinda', product: 'AirPods Pro 2nd Gen', qty: 30, date: '2026-11-27', status: 'Pending' },
  { id: 4, ref: 'TRF-004', from: 'Main Warehouse', to: 'Worker A - Luanda', product: 'JBL Charge 5 Speaker', qty: 15, date: '2026-11-26', status: 'Completed' },
  { id: 5, ref: 'TRF-005', from: 'Worker B - Benguela', to: 'Main Warehouse', product: 'USB-C Hub 7-in-1', qty: 10, date: '2026-11-25', status: 'Completed' },
  { id: 6, ref: 'TRF-006', from: 'Main Warehouse', to: 'Worker D - Huambo', product: 'Laptop HP ProBook 450', qty: 3, date: '2026-11-25', status: 'Pending' },
  { id: 7, ref: 'TRF-007', from: 'Worker A - Luanda', to: 'Worker B - Benguela', product: 'Samsung Galaxy A54', qty: 8, date: '2026-11-24', status: 'Completed' },
  { id: 8, ref: 'TRF-008', from: 'Main Warehouse', to: 'Worker C - Cabinda', product: 'MacBook Air M3', qty: 2, date: '2026-11-23', status: 'Completed' },
];

const columns = [
  {
    header: 'Reference',
    accessor: 'ref',
    render: (row) => <span className="font-medium text-teal-600">{row.ref}</span>,
  },
  { header: 'From', accessor: 'from' },
  { header: 'To', accessor: 'to' },
  { header: 'Product', accessor: 'product' },
  { header: 'Qty', accessor: 'qty', align: 'right' },
  { header: 'Date', accessor: 'date' },
  {
    header: 'Status',
    accessor: 'status',
    render: (row) => <StatusBadge status={row.status} />,
  },
];

export default function WorkerTransfers() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Worker Transfers</h1>
          <p className="text-sm text-gray-500 mt-0.5">Internal stock transfers between workers and warehouses</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Download className="w-4 h-4" />
            Export
          </button>
          <button className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" />
            New Transfer
          </button>
        </div>
      </div>

      <div className="opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <DataTable
          columns={columns}
          data={transfers}
          searchPlaceholder="Search transfers..."
        />
      </div>
    </div>
  );
}
