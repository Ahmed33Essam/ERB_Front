import { Plus, Download } from 'lucide-react';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';

const suppliers = [
  { id: 1, name: 'China Electronics Ltd.', city: 'Guangzhou', phone: '+86 20 8765 4321', balanceUsd: 'USD 45,000.00', balanceKz: 'Kz 0', status: 'Active' },
  { id: 2, name: 'Dubai Tech Trading', city: 'Dubai', phone: '+971 4 567 8901', balanceUsd: 'USD 12,500.00', balanceKz: 'Kz 0', status: 'Active' },
  { id: 3, name: 'Istanbul Wholesale', city: 'Istanbul', phone: '+90 212 345 6789', balanceUsd: 'USD 8,200.00', balanceKz: 'Kz 0', status: 'Active' },
  { id: 4, name: 'Shenzhen Digital Co.', city: 'Shenzhen', phone: '+86 755 2345 6789', balanceUsd: 'USD 0.00', balanceKz: 'Kz 0', status: 'Active' },
  { id: 5, name: 'Mumbai Accessories', city: 'Mumbai', phone: '+91 22 2345 6789', balanceUsd: 'USD 3,400.00', balanceKz: 'Kz 0', status: 'Active' },
  { id: 6, name: 'São Paulo Imports', city: 'São Paulo', phone: '+55 11 2345 6789', balanceUsd: 'USD 0.00', balanceKz: 'Kz 0', status: 'Inactive' },
  { id: 7, name: 'Lagos Components', city: 'Lagos', phone: '+234 1 234 5678', balanceUsd: 'USD 6,700.00', balanceKz: 'Kz 0', status: 'Active' },
  { id: 8, name: 'Yiwu Market Direct', city: 'Yiwu', phone: '+86 579 8765 4321', balanceUsd: 'USD 22,100.00', balanceKz: 'Kz 0', status: 'Active' },
];

const columns = [
  { header: 'Supplier', accessor: 'name' },
  { header: 'City', accessor: 'city' },
  { header: 'Phone', accessor: 'phone' },
  { header: 'Balance (USD)', accessor: 'balanceUsd', align: 'right' },
  { header: 'Balance (Kz)', accessor: 'balanceKz', align: 'right' },
  {
    header: 'Status',
    accessor: 'status',
    render: (row) => <StatusBadge status={row.status} />,
  },
];

export default function Suppliers() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Suppliers</h1>
          <p className="text-sm text-gray-500 mt-0.5">{suppliers.length} total suppliers</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Download className="w-4 h-4" />
            Export
          </button>
          <button className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" />
            New Supplier
          </button>
        </div>
      </div>

      <div className="opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <DataTable
          columns={columns}
          data={suppliers}
          searchPlaceholder="Search suppliers..."
        />
      </div>
    </div>
  );
}
