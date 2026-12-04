import { useState } from 'react';
import { FileText, Users, Package, DollarSign, TrendingUp, BarChart3, Download, Share2, ExternalLink } from 'lucide-react';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';

const reports = [
  { id: 'customer-balances', titleKey: 'customerBalancesReport', title: 'Customer Balances', desc: 'Outstanding balances for all customers in USD and Kz', icon: Users, color: 'bg-blue-50 text-blue-600', controller: true },
  { id: 'customer-statement', titleKey: 'customerStatementReport', title: 'Customer Statement', desc: 'Detailed transaction history per customer', icon: FileText, color: 'bg-teal-50 text-teal-600', controller: false },
  { id: 'supplier-balances', titleKey: 'supplierBalancesReport', title: 'Supplier Balances', desc: 'Amounts owed to suppliers by currency', icon: Users, color: 'bg-purple-50 text-purple-600', controller: true },
  { id: 'sales-report', titleKey: 'salesReportTitle', title: 'Sales Report', desc: 'Revenue breakdown by product, customer, and period', icon: TrendingUp, color: 'bg-emerald-50 text-emerald-600', controller: true },
  { id: 'inventory-report', titleKey: 'inventoryReportTitle', title: 'Inventory Report', desc: 'Stock levels, low stock alerts, and valuation', icon: Package, color: 'bg-amber-50 text-amber-600', controller: false },
  { id: 'profit-loss', titleKey: 'profitLossReport', title: 'Profit & Loss', desc: 'Revenue vs expenses summary for a period', icon: DollarSign, color: 'bg-red-50 text-red-600', controller: true },
  { id: 'cashbox-report', titleKey: 'cashboxReportTitle', title: 'Cashbox Report', desc: 'Cash movements, balances, and reconciliation', icon: DollarSign, color: 'bg-cyan-50 text-cyan-600', controller: true },
  { id: 'expense-report', titleKey: 'expenseReportTitle', title: 'Expense Report', desc: 'Expenses by category, period, and payment method', icon: BarChart3, color: 'bg-orange-50 text-orange-600', controller: false },
];

export default function Reports() {
  const [toast, setToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const { t } = useLanguage();

  const handleAction = (report, format) => {
    setToastMsg(`${t[report.titleKey] || report.title} — ${format} ${t.reportGenerated || 'generated'}`);
    setToast(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t.reports}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{t.generateExport}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        {reports.map((report, i) => (
          <div
            key={report.id}
            className="bg-white rounded-xl border border-gray-200 p-5 card-hover flex flex-col opacity-0 animate-slide-up"
            style={{ animationDelay: `${0.05 + i * 0.03}s` }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 rounded-lg ${report.color} flex items-center justify-center`}>
                <report.icon className="w-5 h-5" />
              </div>
              {report.controller && (
                <span className="text-[10px] font-medium text-teal-600 bg-teal-50 border border-teal-200 rounded px-1.5 py-0.5">
                  {t.visibleToController}
                </span>
              )}
            </div>
            <h3 className="font-semibold text-gray-900 text-sm mb-1">{t[report.titleKey] || report.title}</h3>
            <p className="text-xs text-gray-500 mb-4 leading-relaxed flex-1">{report.desc}</p>
            <div className="flex items-center gap-1.5">
              <button onClick={() => handleAction(report, 'Open')} className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-teal-600 border border-teal-200 rounded-lg hover:bg-teal-50 transition-all">
                <ExternalLink className="w-3 h-3" />
                {t.open}
              </button>
              <button onClick={() => handleAction(report, 'PDF')} className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
                <Download className="w-3 h-3" />
                PDF
              </button>
              <button onClick={() => handleAction(report, 'Excel')} className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
                <Download className="w-3 h-3" />
                Excel
              </button>
              <button onClick={() => handleAction(report, 'Share')} className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
                <Share2 className="w-3 h-3" />
                {t.share}
              </button>
            </div>
          </div>
        ))}
      </div>

      <Toast message={toastMsg} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}
