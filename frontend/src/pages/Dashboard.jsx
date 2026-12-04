import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DollarSign, Users, Package, FileText, TrendingUp, TrendingDown,
  ArrowUpRight, ShoppingCart, Wallet, BarChart3
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAnimatedCounter } from '../utils/useAnimatedCounter';

function AnimatedStat({ value, prefix = '', suffix = '' }) {
  const num = typeof value === 'number' ? value : parseInt(value.replace(/[^0-9]/g, ''), 10) || 0;
  const { count, ref } = useAnimatedCounter(num);
  const formatted = prefix + count.toLocaleString() + suffix;
  return <span ref={ref}>{formatted}</span>;
}

const stats = [
  { key: 'totalRevenue', value: 'USD 124,500.00', change: '+12.5%', trend: 'up', icon: DollarSign, color: 'from-teal-500 to-cyan-500' },
  { key: 'activeCustomers', value: '284', change: '+8', trend: 'up', icon: Users, color: 'from-blue-500 to-indigo-500' },
  { key: 'productsInStock', value: '1,432', change: '-23', trend: 'down', icon: Package, color: 'from-purple-500 to-pink-500' },
  { key: 'pendingInvoices', value: '47', change: 'USD 32,100', trend: 'neutral', icon: FileText, color: 'from-amber-500 to-orange-500' },
];

const recentInvoices = [
  { id: 'INV-001', customer: 'Ahmed Trading Co.', date: '2026-11-28', amount: 'USD 4,250.00', status: 'Paid' },
  { id: 'INV-002', customer: 'Luanda Supplies Ltd.', date: '2026-11-27', amount: 'USD 1,800.00', status: 'Pending' },
  { id: 'INV-003', customer: 'Global Imports SA', date: '2026-11-27', amount: 'Kz 2,340,000', status: 'Paid' },
  { id: 'INV-004', customer: 'Casa Nova Comercial', date: '2026-11-26', amount: 'USD 6,100.00', status: 'Partial' },
  { id: 'INV-005', customer: 'Benguela Corp.', date: '2026-11-25', amount: 'USD 950.00', status: 'Unpaid' },
];

const topProducts = [
  { name: 'Product 1', sold: 145, revenue: 'USD 43,500', pct: 92 },
  { name: 'Product 2', sold: 89, revenue: 'USD 89,100', pct: 78 },
  { name: 'Product 3', sold: 67, revenue: 'USD 53,600', pct: 65 },
  { name: 'Product 4', sold: 234, revenue: 'USD 46,800', pct: 55 },
  { name: 'Product 5', sold: 52, revenue: 'USD 31,200', pct: 42 },
];

const statusColors = {
  Paid: 'bg-emerald-50 text-emerald-700',
  Pending: 'bg-amber-50 text-amber-700',
  Partial: 'bg-blue-50 text-blue-700',
  Unpaid: 'bg-red-50 text-red-700',
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [revenuePeriod, setRevenuePeriod] = useState('3M');

  const quickActions = [
    { icon: ShoppingCart, label: t.newInvoice, desc: t.createSalesInvoice, color: 'text-teal-600 bg-teal-50', path: '/sales-invoices' },
    { icon: Users, label: t.addCustomer, desc: t.registerNewClient, color: 'text-blue-600 bg-blue-50', path: '/customers/new' },
    { icon: Wallet, label: t.recordPayment, desc: t.collectionsAndPayments, color: 'text-purple-600 bg-purple-50', path: '/collections' },
    { icon: BarChart3, label: t.viewReports, desc: t.salesAndAnalytics, color: 'text-amber-600 bg-amber-50', path: '/reports' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 animate-stagger">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.key} className="bg-white rounded-xl border border-gray-200 p-5 card-hover group">
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg shadow-teal-500/10 group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                {stat.trend === 'up' && (
                  <div className="flex items-center gap-0.5 text-emerald-600 text-xs font-medium">
                    <TrendingUp className="w-3.5 h-3.5" />
                    {stat.change}
                  </div>
                )}
                {stat.trend === 'down' && (
                  <div className="flex items-center gap-0.5 text-red-500 text-xs font-medium">
                    <TrendingDown className="w-3.5 h-3.5" />
                    {stat.change}
                  </div>
                )}
                {stat.trend === 'neutral' && (
                  <div className="text-gray-400 text-xs font-medium">{stat.change}</div>
                )}
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-0.5 tabular-nums">
                {stat.key === 'totalRevenue' ? <AnimatedStat value={124500} prefix="USD " suffix=".00" /> :
                 stat.key === 'activeCustomers' ? <AnimatedStat value={284} /> :
                 stat.key === 'productsInStock' ? <AnimatedStat value={1432} /> :
                 <AnimatedStat value={47} />}
              </div>
              <div className="text-sm text-gray-500">{t[stat.key]}</div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 bg-white rounded-xl border border-gray-200 p-5 card-hover opacity-0 animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-semibold text-gray-900">{t.revenueOverview}</h3>
              <p className="text-sm text-gray-400 mt-0.5">{t.monthlyRevenueTrend}</p>
            </div>
            <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5">
              {['7D', '1M', '3M', '1Y'].map((period) => (
                <button
                  key={period}
                  onClick={() => setRevenuePeriod(period)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-all duration-200 ${
                    revenuePeriod === period ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>
          <div className="h-56 relative">
            <svg viewBox="0 0 600 200" className="w-full h-full" preserveAspectRatio="none">
              <defs>
                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#14b8a6" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[0, 1, 2, 3, 4].map((i) => (
                <line key={i} x1="0" y1={i * 50} x2="600" y2={i * 50} stroke="#f1f5f9" strokeWidth="1" />
              ))}
              <path d="M0,160 C50,140 100,120 150,100 C200,80 250,110 300,90 C350,70 400,40 450,50 C500,60 550,30 600,20" fill="url(#chartGrad)" stroke="none" />
              <path d="M0,160 C50,140 100,120 150,100 C200,80 250,110 300,90 C350,70 400,40 450,50 C500,60 550,30 600,20" fill="none" stroke="#14b8a6" strokeWidth="2.5" strokeLinecap="round" className="animate-fade-in" style={{ animationDelay: '0.5s' }} />
              <circle cx="600" cy="20" r="4" fill="#14b8a6" className="animate-pulse-glow" />
            </svg>
            <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-[10px] text-gray-400 py-1">
              <span>125K</span><span>100K</span><span>75K</span><span>50K</span><span>25K</span>
            </div>
          </div>
          <div className="flex justify-between text-[10px] text-gray-400 mt-2 px-4">
            {['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'].map((m) => <span key={m}>{m}</span>)}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 card-hover opacity-0 animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-semibold text-gray-900">{t.topProducts}</h3>
            <button onClick={() => navigate('/products')} className="text-xs text-teal-600 font-medium hover:text-teal-700 transition-colors">{t.viewAll}</button>
          </div>
          <div className="space-y-4">
            {topProducts.map((p, i) => (
              <div key={i} className="group">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition-colors">{p.name}</span>
                  <span className="text-xs text-gray-400">{p.sold} {t.sold}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 transition-all duration-1000 ease-out" style={{ width: `${p.pct}%` }} />
                </div>
                <div className="text-[11px] text-gray-400 mt-1">{p.revenue}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden card-hover opacity-0 animate-slide-up" style={{ animationDelay: '0.5s' }}>
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div>
            <h3 className="text-base font-semibold text-gray-900">{t.recentInvoices}</h3>
            <p className="text-sm text-gray-400 mt-0.5">{t.latestSales}</p>
          </div>
          <button onClick={() => navigate('/sales-invoices')} className="flex items-center gap-1 text-sm text-teal-600 font-medium hover:text-teal-700 transition-colors">
            {t.viewAll} <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50/80">
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{t.invoice}</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{t.customer}</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{t.date}</th>
              <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">{t.amount}</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{t.status}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {recentInvoices.map((inv, i) => (
              <tr key={inv.id} className="table-row-hover cursor-pointer" onClick={() => navigate('/sales-invoices')} style={{ animationDelay: `${0.6 + i * 0.05}s` }}>
                <td className="px-5 py-3.5 text-sm font-medium text-teal-600">{inv.id}</td>
                <td className="px-5 py-3.5 text-sm text-gray-700">{inv.customer}</td>
                <td className="px-5 py-3.5 text-sm text-gray-500">{inv.date}</td>
                <td className="px-5 py-3.5 text-sm text-gray-900 font-medium text-right tabular-nums">{inv.amount}</td>
                <td className="px-5 py-3.5">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[inv.status]}`}>
                    {inv.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.6s' }}>
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <button key={action.label} onClick={() => navigate(action.path)} className="bg-white rounded-xl border border-gray-200 p-4 text-left card-hover group">
              <div className={`w-9 h-9 rounded-lg ${action.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300`}>
                <Icon className="w-4.5 h-4.5" />
              </div>
              <div className="text-sm font-semibold text-gray-900">{action.label}</div>
              <div className="text-xs text-gray-400 mt-0.5">{action.desc}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
