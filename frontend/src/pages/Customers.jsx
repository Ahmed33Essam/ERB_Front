import { useNavigate } from 'react-router-dom';
import { Plus, Download, Upload } from 'lucide-react';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';

const customers = [
  { id: 1, name: 'Ahmed Trading Co.', city: 'Luanda', phone: '+244 923 456 789', balanceUsd: 'USD 2,000.00', balanceKz: 'Kz 531,000', status: 'Active' },
  { id: 2, name: 'Casa Nova Comercial', city: 'Benguela', phone: '+244 912 345 678', balanceUsd: 'USD 5,400.00', balanceKz: 'Kz 1,200,000', status: 'Active' },
  { id: 3, name: 'Global Imports SA', city: 'Luanda', phone: '+244 934 567 890', balanceUsd: 'USD 0.00', balanceKz: 'Kz 0', status: 'Active' },
  { id: 4, name: 'Benguela Corp.', city: 'Benguela', phone: '+244 945 678 901', balanceUsd: 'USD 1,250.00', balanceKz: 'Kz 350,000', status: 'Active' },
  { id: 5, name: 'Luanda Supplies Ltd.', city: 'Luanda', phone: '+244 956 789 012', balanceUsd: 'USD 8,100.00', balanceKz: 'Kz 0', status: 'Active' },
  { id: 6, name: 'Porto Amboim Trade', city: 'Porto Amboim', phone: '+244 967 890 123', balanceUsd: 'USD 0.00', balanceKz: 'Kz 2,100,000', status: 'Inactive' },
  { id: 7, name: 'Cabinda Wholesale', city: 'Cabinda', phone: '+244 978 901 234', balanceUsd: 'USD 3,750.00', balanceKz: 'Kz 0', status: 'Active' },
  { id: 8, name: 'Namibe Distributors', city: 'Namibe', phone: '+244 989 012 345', balanceUsd: 'USD 920.00', balanceKz: 'Kz 150,000', status: 'Active' },
  { id: 9, name: 'Huambo Electronics', city: 'Huambo', phone: '+244 990 123 456', balanceUsd: 'USD 0.00', balanceKz: 'Kz 450,000', status: 'Active' },
  { id: 10, name: 'Malanje Goods Co.', city: 'Malanje', phone: '+244 911 234 567', balanceUsd: 'USD 6,200.00', balanceKz: 'Kz 800,000', status: 'Active' },
  { id: 11, name: 'Lobito Marine Supplies', city: 'Lobito', phone: '+244 922 345 678', balanceUsd: 'USD 15,000.00', balanceKz: 'Kz 3,200,000', status: 'Active' },
  { id: 12, name: 'Soyo Gas & Trade', city: 'Soyo', phone: '+244 933 456 789', balanceUsd: 'USD 0.00', balanceKz: 'Kz 0', status: 'Inactive' },
];

const columns = [
  { header: 'Customer', accessor: 'name' },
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

export default function Customers() {
  const navigate = useNavigate();

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="text-sm text-gray-500 mt-0.5">{customers.length} total customers</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all duration-200">
            <Upload className="w-4 h-4" />
            Import
          </button>
          <button className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all duration-200">
            <Download className="w-4 h-4" />
            Export
          </button>
          <button
            onClick={() => navigate('/customers/new')}
            className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary"
          >
            <Plus className="w-4 h-4" />
            New Customer
          </button>
        </div>
      </div>

      <div className="opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <DataTable
          columns={columns}
          data={customers}
          searchPlaceholder="Search customers..."
          onRowClick={(row) => navigate(`/customers/${row.id}`)}
        />
      </div>
    </div>
  );
}
