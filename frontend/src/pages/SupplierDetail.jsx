import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, RefreshCw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount, moneyText } from '../lib/money';

// One supplier in full: who they are, what we owe them, the purchases behind that, and what we
// have paid them. Every amount stays in its own currency.
const money = (p) => moneyText(p ? p.usd : 0, p ? p.kz : 0);
const num = (v) => fmtAmount(v);
const day = (d) => (d ? String(d).slice(0, 10) : '—');

// The API answers in enums; the page reads them as words.
const purchaseStatus = (status) => {
  const v = String(status || '').toUpperCase();
  if (v === 'DRAFT') return 'Draft';
  if (v === 'AWAITING_RECEIPT') return 'Awaiting receipt';
  if (v === 'PARTIAL') return 'Partial';
  if (v === 'RECEIVED') return 'Received';
  if (v === 'CANCELLED') return 'Cancelled';
  return status || '—';
};

const purchaseType = (type) => {
  const v = String(type || '').toUpperCase();
  if (v === 'CONTAINER_ORDER') return 'Container order';
  if (v === 'LOCAL_PURCHASE') return 'Local purchase';
  if (v === 'DAMAGED_REPLACEMENT') return 'Damaged replacement';
  return type || '—';
};

export default function SupplierDetail() {
  const { id } = useParams();
  const { t, lang } = useLanguage();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);

  const [supplier, setSupplier] = useState(null);
  const [purchases, setPurchases] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [s, p, pay] = await Promise.all([
        api.get(`/suppliers/${id}`),
        api.get(`/purchases?supplierId=${id}`),
        api.get(`/supplier-payments?supplierId=${id}`),
      ]);
      setSupplier(s.data || null);
      setPurchases(p.data || []);
      setPayments(pay.data || []);
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setLoading(false);
    }
  }, [id, lang]);

  useEffect(() => { load(); }, [load]);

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
  if (!supplier) return null;

  const info = [
    [L('phone', 'Phone'), supplier.phone || '—'],
    [L('city', 'City'), supplier.city || '—'],
    [L('contactPerson', 'Contact person'), supplier.contactPerson || '—'],
    [L('email', 'Email'), supplier.email || '—'],
    [L('address', 'Address'), supplier.address || '—'],
    [L('taxNumber', 'Tax number'), supplier.taxNumber || '—'],
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/suppliers" className="p-2 text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-gray-900">{supplier.name}</h1>
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                {supplier.type === 'EXTERNAL' ? L('external', 'External') : supplier.type === 'LOCAL' ? L('local', 'Local') : supplier.type}
              </span>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${supplier.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                {supplier.isActive ? L('active', 'Active') : L('inactive', 'Inactive')}
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-0.5">{supplier.code || '—'}{supplier.defaultCurrency ? ` · ${supplier.defaultCurrency}` : ''}</p>
          </div>
        </div>
        <Link
          to={`/statements/supplier/${supplier.id}`}
          className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"
        >
          {L('statement', 'Statement')}
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">{L('weOweUsd', 'We owe (USD)')}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1 tabular-nums">{num(supplier.balanceUsd)}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">{L('weOweKz', 'We owe (Kz)')}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1 tabular-nums">{num(supplier.balanceKz)}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">{L('advancePaid', 'Advance paid to them')}</p>
          <p className="text-lg font-semibold text-gray-900 mt-1 tabular-nums">{`USD ${num(supplier.creditUsd)} · Kz ${num(supplier.creditKz)}`}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">{L('supplierInfo', 'Supplier details')}</h2>
        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {info.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-gray-500">{label}</dt>
              <dd className="text-sm text-gray-900 mt-0.5">{value}</dd>
            </div>
          ))}
        </dl>
        {supplier.notes ? (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-500">{L('notes', 'Notes')}</p>
            <p className="text-sm text-gray-700 mt-0.5 whitespace-pre-line">{supplier.notes}</p>
          </div>
        ) : null}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900">{L('purchases', 'Purchases')}</h2>
          <Link to="/purchasing" className="text-sm font-medium text-teal-600">{L('viewAll', 'View all')}</Link>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50/50">
              <th className="text-left py-3 px-4 font-medium text-gray-500">{L('orderNumber', 'Order')}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{L('date', 'Date')}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{L('type', 'Type')}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{L('total', 'Total')}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{L('status', 'Status')}</th>
            </tr>
          </thead>
          <tbody>
            {purchases.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-sm text-gray-400">{L('noPurchases', 'No purchases yet')}</td></tr>
            ) : purchases.map((p) => (
              <tr key={p.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                <td className="py-3 px-4 text-gray-900 font-medium">{p.number}</td>
                <td className="py-3 px-4 text-gray-600">{day(p.date)}</td>
                <td className="py-3 px-4 text-gray-600">{purchaseType(p.type)}</td>
                <td className="text-right py-3 px-4 tabular-nums text-gray-900">{money(p.total)}</td>
                <td className="py-3 px-4">
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{purchaseStatus(p.status)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200">
          <h2 className="text-sm font-semibold text-gray-900">{L('paymentsMade', 'Payments made')}</h2>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50/50">
              <th className="text-left py-3 px-4 font-medium text-gray-500">{L('paymentNumber', 'Payment')}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{L('date', 'Date')}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{L('amount', 'Amount')}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{L('cashbox', 'Cashbox')}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{L('status', 'Status')}</th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-sm text-gray-400">{L('noPayments', 'No payments yet')}</td></tr>
            ) : payments.map((p) => (
              <tr key={p.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                <td className="py-3 px-4 text-gray-900 font-medium">{p.number}</td>
                <td className="py-3 px-4 text-gray-600">{day(p.date)}</td>
                <td className="text-right py-3 px-4 tabular-nums text-gray-900">
                  {num(p.amount)} <span className="text-xs text-gray-400">{p.currency}</span>
                </td>
                <td className="py-3 px-4 text-gray-600">{p.cashbox || '—'}</td>
                <td className="py-3 px-4">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${p.status === 'Posted' ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>{p.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
