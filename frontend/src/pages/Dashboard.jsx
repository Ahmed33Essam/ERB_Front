import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DollarSign, Users, Package, FileText, TrendingUp, TrendingDown,
  ArrowUpRight, ShoppingCart, Wallet, BarChart3, RefreshCw,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount, moneyText, hasKz } from '../lib/money';
import { useAnimatedCounter } from '../utils/useAnimatedCounter';

function AnimatedStat({ value, prefix = '' }) {
  const { count, ref } = useAnimatedCounter(Number(value) || 0);
  return <span ref={ref}>{prefix}{count.toLocaleString()}</span>;
}

const statusColors = {
  Paid: 'bg-emerald-50 text-emerald-700',
  Pending: 'bg-amber-50 text-amber-700',
  Partial: 'bg-blue-50 text-blue-700',
  Unpaid: 'bg-red-50 text-red-700',
};

const PERIODS = ['7D', '1M', '3M', '1Y'];

// The chart draws the USD series; when the period has Kz amounts too, a second line shows them
// on their own scale, because the two currencies are never added together.
function RevenueChart({ chart }) {
  if (!chart || chart.length === 0) return null;
  const width = 600;
  const height = 180;
  const maxUsd = Math.max(1, ...chart.map((c) => Number(c.usd) || 0));
  const maxKz = Math.max(0, ...chart.map((c) => Number(c.kz) || 0));
  const x = (i) => (chart.length === 1 ? width / 2 : (i / (chart.length - 1)) * width);
  const yUsd = (v) => height - ((Number(v) || 0) / maxUsd) * (height - 20);
  const yKz = (v) => height - ((Number(v) || 0) / (maxKz || 1)) * (height - 20);
  const line = (points) => points.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const usdPoints = chart.map((c, i) => [x(i), yUsd(c.usd)]);
  const usdPath = line(usdPoints);
  const areaPath = `${usdPath} L${width},${height} L0,${height} Z`;

  return (
    <>
      <div className="h-56 relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full" preserveAspectRatio="none">
          <defs>
            <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#14b8a6" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1="0" y1={(i * height) / 4} x2={width} y2={(i * height) / 4} stroke="#f1f5f9" strokeWidth="1" />
          ))}
          <path d={areaPath} fill="url(#chartGrad)" stroke="none" />
          <path d={usdPath} fill="none" stroke="#14b8a6" strokeWidth="2.5" strokeLinecap="round" />
          {maxKz > 0 && (
            <path d={line(chart.map((c, i) => [x(i), yKz(c.kz)]))} fill="none" stroke="#6366f1" strokeWidth="2" strokeDasharray="4 3" strokeLinecap="round" />
          )}
        </svg>
        <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-[10px] text-gray-400 py-1">
          <span>{fmtAmount(maxUsd)}</span>
          <span>{fmtAmount(Math.round(maxUsd / 2))}</span>
          <span>0</span>
        </div>
      </div>
      <div className="flex justify-between text-[10px] text-gray-400 mt-2 px-4">
        {chart.map((c) => <span key={c.key}>{c.label}</span>)}
      </div>
      {maxKz > 0 && (
        <div className="flex items-center gap-4 mt-2 text-[10px] text-gray-400 px-4">
          <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-teal-500 inline-block" /> USD</span>
          <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-indigo-500 inline-block" /> Kz</span>
        </div>
      )}
    </>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { t, lang } = useLanguage();
  const [period, setPeriod] = useState('3M');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (p) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/dashboard?period=${p}`);
      setData(res.data);
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => { load(period); }, [load, period]);

  const quickActions = [
    { icon: ShoppingCart, label: t.newInvoice, desc: t.createSalesInvoice, color: 'text-teal-600 bg-teal-50', path: '/sales-invoices' },
    { icon: Users, label: t.addCustomer, desc: t.registerNewClient, color: 'text-blue-600 bg-blue-50', path: '/customers/new' },
    { icon: Wallet, label: t.recordPayment, desc: t.collectionsAndPayments, color: 'text-purple-600 bg-purple-50', path: '/collections' },
    { icon: BarChart3, label: t.viewReports, desc: t.salesAndAnalytics, color: 'text-amber-600 bg-amber-50', path: '/reports' },
  ];

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="bg-red-50 border border-red-100 rounded-xl p-5 text-sm text-red-700 flex items-center justify-between">
        <span>{error}</span>
        <button onClick={() => load(period)} className="flex items-center gap-1 font-medium">
          <RefreshCw className="w-4 h-4" /> {t.retry}
        </button>
      </div>
    );
  }

  const stats = data?.stats || {};
  const cards = [
    {
      key: 'totalRevenue',
      icon: DollarSign,
      color: 'from-teal-500 to-cyan-500',
      value: <AnimatedStat value={stats.totalRevenue?.usd || 0} prefix="USD " />,
      extra: hasKz(stats.totalRevenue?.kz) ? `Kz ${fmtAmount(stats.totalRevenue?.kz)}` : null,
      change: stats.totalRevenue?.changePct !== undefined ? `${stats.totalRevenue.changePct > 0 ? '+' : ''}${stats.totalRevenue.changePct}%` : '',
      trend: (stats.totalRevenue?.changePct || 0) >= 0 ? 'up' : 'down',
    },
    {
      key: 'activeCustomers',
      icon: Users,
      color: 'from-blue-500 to-indigo-500',
      value: <AnimatedStat value={stats.activeCustomers?.count || 0} />,
      extra: null,
      change: `+${stats.activeCustomers?.newThisMonth || 0}`,
      trend: 'up',
    },
    {
      key: 'productsInStock',
      icon: Package,
      color: 'from-purple-500 to-pink-500',
      value: <AnimatedStat value={stats.productsInStock?.units || 0} />,
      extra: `${stats.productsInStock?.products || 0} ${t.products}`,
      change: `-${stats.productsInStock?.lowStock || 0}`,
      trend: 'down',
    },
    {
      key: 'pendingInvoices',
      icon: FileText,
      color: 'from-amber-500 to-orange-500',
      value: <AnimatedStat value={stats.pendingInvoices?.count || 0} />,
      extra: moneyText(stats.pendingInvoices?.amountUsd, stats.pendingInvoices?.amountKz),
      change: '',
      trend: 'neutral',
    },
  ];

  const topProducts = data?.topProducts || [];
  const recentInvoices = data?.recentInvoices || [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 animate-stagger">
        {cards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.key} className="bg-white rounded-xl border border-gray-200 p-5 card-hover group">
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg shadow-teal-500/10 group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                {stat.trend === 'up' && stat.change && (
                  <div className="flex items-center gap-0.5 text-emerald-600 text-xs font-medium">
                    <TrendingUp className="w-3.5 h-3.5" />
                    {stat.change}
                  </div>
                )}
                {stat.trend === 'down' && stat.change && (
                  <div className="flex items-center gap-0.5 text-red-500 text-xs font-medium">
                    <TrendingDown className="w-3.5 h-3.5" />
                    {stat.change}
                  </div>
                )}
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-0.5 tabular-nums">{stat.value}</div>
              {stat.extra && <div className="text-xs text-gray-400 tabular-nums mb-0.5">{stat.extra}</div>}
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
              {PERIODS.map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-all duration-200 ${
                    period === p ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <RevenueChart chart={data?.chart} />
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 card-hover opacity-0 animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-semibold text-gray-900">{t.topProducts}</h3>
            <button onClick={() => navigate('/products')} className="text-xs text-teal-600 font-medium hover:text-teal-700 transition-colors">{t.viewAll}</button>
          </div>
          {topProducts.length === 0 ? (
            <p className="text-sm text-gray-400 py-6 text-center">{t.noData}</p>
          ) : (
            <div className="space-y-4">
              {topProducts.map((p) => (
                <div key={p.productId} className="group">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition-colors">{p.name}</span>
                    <span className="text-xs text-gray-400">{p.sold} {t.sold}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 transition-all duration-1000 ease-out" style={{ width: `${p.pct}%` }} />
                  </div>
                  <div className="text-[11px] text-gray-400 mt-1">{moneyText(p.revenueUsd, p.revenueKz)}</div>
                </div>
              ))}
            </div>
          )}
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
        {recentInvoices.length === 0 ? (
          <p className="text-sm text-gray-400 py-10 text-center">{t.noData}</p>
        ) : (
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
                <tr key={inv.invoiceId} className="table-row-hover cursor-pointer" onClick={() => navigate('/sales-invoices')} style={{ animationDelay: `${0.6 + i * 0.05}s` }}>
                  <td className="px-5 py-3.5 text-sm font-medium text-teal-600">{inv.id}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-700">{inv.customer}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-500">{inv.date}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-900 font-medium text-right tabular-nums">{moneyText(inv.amountUsd, inv.amountKz)}</td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[inv.status] || 'bg-gray-50 text-gray-600'}`}>
                      {inv.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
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
