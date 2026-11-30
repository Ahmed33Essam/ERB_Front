import { Plus, Download } from 'lucide-react';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';

const exchanges = [
  { id: 1, ref: 'EXC-001', customer: 'Ahmed Trading Co.', fromProduct: 'Samsung Galaxy A54', toProduct: 'Samsung Galaxy A55', qty: 2, date: '2026-11-28', reason: 'Defective unit', status: 'Completed' },
  { id: 2, ref: 'EXC-002', customer: 'Casa Nova Comercial', fromProduct: 'iPhone 15 Pro Max (256GB)', toProduct: 'iPhone 15 Pro Max (512GB)', qty: 1, date: '2026-11-27', reason: 'Customer upgrade', status: 'Completed' },
  { id: 3, ref: 'EXC-003', customer: 'Benguela Corp.', fromProduct: 'JBL Charge 5 (Black)', toProduct: 'JBL Charge 5 (Blue)', qty: 3, date: '2026-11-26', reason: 'Color preference', status: 'Pending' },
  { id: 4, ref: 'EXC-004', customer: 'Global Imports SA', fromProduct: 'Laptop HP ProBook 450', toProduct: 'MacBook Air M3', qty: 1, date: '2026-11-25', reason: 'Model change', status: 'Completed' },
  { id: 5, ref: 'EXC-005', customer: 'Luanda Supplies Ltd.', fromProduct: 'USB-C Hub 7-in-1', toProduct: 'USB-C Hub 10-in-1', qty: 5, date: '2026-11-24', reason: 'Specification upgrade', status: 'Completed' },
  { id: 6, ref: 'EXC-006', customer: 'Cabinda Wholesale', fromProduct: 'AirPods Pro 2 (USB-C)', toProduct: 'AirPods Pro 2 (Lightning)', qty: 10, date: '2026-11-23', reason: 'Compatibility', status: 'Cancelled' },
];

const columns = [
  {
    header: 'Reference',
    accessor: 'ref',
    render: (row) => <span className="font-medium text-teal-600">{row.ref}</span>,
  },
  { header: 'Customer', accessor: 'customer' },
  { header: 'From Product', accessor: 'fromProduct' },
  { header: 'To Product', accessor: 'toProduct' },
  { header: 'Qty', accessor: 'qty', align: 'right' },
  { header: 'Date', accessor: 'date' },
  { header: 'Reason', accessor: 'reason' },
  {
    header: 'Status',
    accessor: 'status',
    render: (row) => <StatusBadge status={row.status} />,
  },
];

export default function ProductExchange() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Product Exchange</h1>
          <p className="text-sm text-gray-500 mt-0.5">Track product exchanges and replacements</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Download className="w-4 h-4" />
            Export
          </button>
          <button className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" />
            New Exchange
          </button>
        </div>
      </div>

      <div className="opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <DataTable
          columns={columns}
          data={exchanges}
          searchPlaceholder="Search exchanges..."
        />
      </div>
    </div>
  );
}
