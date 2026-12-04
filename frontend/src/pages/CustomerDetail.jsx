import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, RefreshCw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount, moneyText } from '../lib/money';

// One customer in full: who they are, what they owe, the invoices that got them there and the
// money they have paid since. Every amount stays in its own currency.
const money = (p) => moneyText(p ? p.usd : 0, p ? p.kz : 0);
const num = (v) => fmtAmount(v);
const day = (d) => (d ? String(d).slice(0, 10) : '—');

const typeBadge = {
  CASH: 'bg-emerald-50 text-emerald-700',
  CREDIT: 'bg-amber-50 text-amber-700',
  WHOLESALE: 'bg-blue-50 text-blue-700',
};

const invoiceBadge = {
  Paid: 'bg-emerald-50 text-emerald-700',
  Partial: 'bg-blue-50 text-blue-700',
  Unpaid: 'bg-red-50 text-red-700',
  Cancelled: 'bg-gray-100 text-gray-500',
};

export default function CustomerDetail() {
  const { id } = useParams();
  const { t, lang } = useLanguage();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);

  const [customer, setCustomer] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [collections, setCollections] = useState([]);
  const [cashboxes, setCashboxes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [c, inv, col, boxes] = await Promise.all([
        api.get(`/customers/${id}`),
        api.get(`/invoices?customerId=${id}`),
        api.get(`/collections?customerId=${id}`),
        api.get('/cashboxes'),
      ]);
      setCustomer(c.data || null);
      setInvoices(inv.data || []);
      setCollections(col.data || []);
      setCashboxes(boxes.data || []);
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setLoading(false);
    }
  }, [id, lang]);

  useEffect(() => { load(); }, [load]);

  const cashboxName = (boxId) => {
    const box = cashboxes.find((b) => b.id === boxId);
    return box ? box.name : '—';
  };

  if (loading) {
    return <div className="p-10 flex items-center justify-center gap-2 text-sm text-gray-500"><Loader2 size={16} className="animate-spin" /> {L('loading', 'Loading…')}</div>;
  }
  if (error) {
    return (
      <div className="p-6">
        <div className="px-4 py-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
          {error}
          <button onClick={load} className="inline-flex items-center gap-1 font-medium text-teal-600">
            <RefreshCw className="w-3.5 h-3.5" /> {L('retry', 'Retry')}
          </button>
        </div>
      </div>
    );
  }
  if (!customer) return null;

  // A limit that was never set is not a limit of zero, so only the currencies that have one show.
  const limit = (usd, kz) => {
    const parts = [];
    if (usd !== null && usd !== undefined) parts.push(`USD ${num(usd)}`);
    if (kz !== null && kz !== undefined) parts.push(`Kz ${num(kz)}`);
    return parts.length ? parts.join(' · ') : '—';
  };

  const info = [
    [L('phone', 'WhatsApp'), customer.phone || '—'],
    [L('city', 'City'), customer.city || '—'],
    [L('address', 'Address'), customer.address || '—'],
    [L('company', 'Company'), customer.company || '—'],
    [L('email', 'Email'), customer.email || '—'],
    [L('taxNumber', 'TIN'), customer.tin || '—'],
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/customers" className="p-2 text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-gray-900">{customer.name}</h1>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeBadge[customer.type] || 'bg-gray-100 text-gray-600'}`}>
                {customer.type === 'CASH' ? L('cash', 'Cash') : customer.type === 'CREDIT' ? L('credit', 'Credit') : customer.type === 'WHOLESALE' ? L('wholesale', 'Wholesale') : customer.type}
              </span>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${customer.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                {customer.isActive ? L('active', 'Active') : L('inactive', 'Inactive')}
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-0.5">{customer.code || '—'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to={`/collections?customer=${customer.id}`}
            className="px-4 py-2 text-sm font-medium btn-primary"
          >
            {L('collectPayment', 'Collect payment')}
          </Link>
          <Link
            to={`/statements/customer/${customer.id}`}
            className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"
          >
            {L('statement', 'Statement')}
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">{L('balanceUsd', 'Balance (USD)')}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1 tabular-nums">{num(customer.balanceUsd)}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">{L('balanceKz', 'Balance (Kz)')}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1 tabular-nums">{num(customer.balanceKz)}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">{L('creditLimit', 'Credit limit')}</p>
          <p className="text-lg font-semibold text-gray-900 mt-1 tabular-nums">{limit(customer.creditLimitUsd, customer.creditLimitKz)}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">{L('creditBalance', 'Advance (credit balance)')}</p>
          <p className="text-lg font-semibold text-gray-900 mt-1 tabular-nums">{`USD ${num(customer.creditUsd)} · Kz ${num(customer.creditKz)}`}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">{L('customerInfo', 'Customer details')}</h2>
        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {info.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-gray-500">{label}</dt>
              <dd className="text-sm text-gray-900 mt-0.5">{value}</dd>
            </div>
          ))}
        </dl>
        {customer.notes ? (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-500">{L('notes', 'Notes')}</p>
            <p className="text-sm text-gray-700 mt-0.5 whitespace-pre-line">{customer.notes}</p>
          </div>
        ) : null}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900">{L('invoices', 'Invoices')}</h2>
          <Link to="/sales-invoices" className="text-sm font-medium text-teal-600">{L('viewAll', 'View all')}</Link>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50/50">
              <th className="text-left py-3 px-4 font-medium text-gray-500">{L('invoiceNumber', 'Invoice')}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{L('date', 'Date')}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{L('total', 'Total')}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{L('openAmount', 'Open')}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{L('status', 'Status')}</th>
            </tr>
          </thead>
          <tbody>
            {invoices.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-sm text-gray-400">{L('noInvoices', 'No invoices yet')}</td></tr>
            ) : invoices.map((inv) => (
              <tr key={inv.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                <td className="py-3 px-4">
                  <Link to={`/sales-invoices/${inv.id}`} className="text-teal-600 font-medium">{inv.number}</Link>
                </td>
                <td className="py-3 px-4 text-gray-600">{day(inv.date)}</td>
                <td className="text-right py-3 px-4 tabular-nums text-gray-900">{money(inv.total)}</td>
                <td className="text-right py-3 px-4 tabular-nums text-gray-900">{money(inv.open)}</td>
                <td className="py-3 px-4">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${invoiceBadge[inv.status] || 'bg-gray-100 text-gray-600'}`}>{inv.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200">
          <h2 className="text-sm font-semibold text-gray-900">{L('payments', 'Payments received')}</h2>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50/50">
              <th className="text-left py-3 px-4 font-medium text-gray-500">{L('collectionNumber', 'Collection')}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{L('date', 'Date')}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{L('amount', 'Amount')}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{L('cashbox', 'Cashbox')}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{L('status', 'Status')}</th>
            </tr>
          </thead>
          <tbody>
            {collections.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-sm text-gray-400">{L('noPayments', 'No payments yet')}</td></tr>
            ) : collections.map((c) => (
              <tr key={c.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                <td className="py-3 px-4 text-gray-900 font-medium">{c.number}</td>
                <td className="py-3 px-4 text-gray-600">{day(c.date)}</td>
                <td className="text-right py-3 px-4 tabular-nums text-gray-900">
                  {num(c.amount)} <span className="text-xs text-gray-400">{c.currency}</span>
                </td>
                <td className="py-3 px-4 text-gray-600">{cashboxName(c.cashboxId)}</td>
                <td className="py-3 px-4">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${c.status === 'Posted' ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>{c.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
