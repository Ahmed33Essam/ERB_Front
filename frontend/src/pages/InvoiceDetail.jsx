import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, FileText, Loader2, RefreshCw, XCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText, getStoredUser } from '../lib/api';
import { fmtAmount, moneyText } from '../lib/money';

// One invoice in full: its lines, the payments that came in, and the customer's statement.
// Money is always shown per currency, never added across USD and Kz.
const money = (p) => moneyText(p ? p.usd : 0, p ? p.kz : 0);
const num = (v) => fmtAmount(v);
const day = (d) => (d ? String(d).slice(0, 10) : '—');

// The statement mixes four entry shapes: invoices and openings carry amounts,
// payments and collections carry payment/settled, returns carry totals.
const entryAmount = (en) => {
  if (en.amounts) return money(en.amounts);
  if (en.payment) {
    const paid = `${num(en.payment.amount)} ${en.payment.currency}`;
    const settled = en.settled && en.settled.currency && en.settled.currency !== en.payment.currency
      ? ` → ${num(en.settled.amount)} ${en.settled.currency}`
      : '';
    return `${paid}${settled}`;
  }
  if (en.totals) return money(en.totals);
  return '—';
};

const statusBadge = {
  Paid: 'bg-emerald-50 text-emerald-700',
  Partial: 'bg-blue-50 text-blue-700',
  Unpaid: 'bg-red-50 text-red-700',
  Cancelled: 'bg-gray-100 text-gray-500',
  Draft: 'bg-gray-100 text-gray-600',
};

export default function InvoiceDetail() {
  const { id } = useParams();
  const { t, lang } = useLanguage();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);
  const user = getStoredUser() || {};
  const canCancel = ['SUPER_ADMIN', 'MANAGER'].includes(user.role);

  const [invoice, setInvoice] = useState(null);
  const [cashboxes, setCashboxes] = useState([]);
  const [statement, setStatement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [inv, boxes] = await Promise.all([api.get(`/invoices/${id}`), api.get('/cashboxes')]);
      setInvoice(inv.data || null);
      setCashboxes(boxes.data || []);
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setLoading(false);
    }
  }, [id, lang]);

  useEffect(() => { load(); }, [load]);

  const loadStatement = useCallback(async () => {
    if (!invoice || !invoice.customerId) return;
    try {
      const res = await api.get(`/customers/${invoice.customerId}/statement`);
      setStatement(res.data || null);
    } catch (err) {
      setActionError(errorText(err, lang));
    }
  }, [invoice, lang]);

  useEffect(() => { if (invoice && invoice.customerId) loadStatement(); }, [invoice, loadStatement]);

  const cashboxName = (boxId) => {
    const box = cashboxes.find((b) => b.id === boxId);
    return box ? box.name : '';
  };

  const cancelInvoice = async () => {
    const reason = window.prompt(L('cancelReasonPrompt', 'Why is this invoice being cancelled?'));
    if (reason === null) return;
    setBusy(true);
    setActionError('');
    try {
      await api.post(`/invoices/${id}/cancel`, { reason: reason.trim() });
      await load();
    } catch (err) {
      setActionError(errorText(err, lang));
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <div className="p-10 flex items-center justify-center gap-2 text-sm text-gray-500"><Loader2 size={16} className="animate-spin" /> {L('loading', 'Loading…')}</div>;
  }
  if (error) {
    return <div className="p-6"><div className="px-4 py-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{error}</div></div>;
  }
  if (!invoice) return null;

  const items = invoice.items || [];
  const payments = invoice.payments || [];
  const entries = statement ? statement.entries || [] : [];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/sales-invoices" className="p-2 text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-gray-900">{invoice.number}</h1>
              <span className={`text-xs px-2 py-0.5 rounded ${statusBadge[invoice.status] || 'bg-gray-100 text-gray-600'}`}>{invoice.status}</span>
            </div>
            <p className="text-sm text-gray-500">
              {day(invoice.date)} · {invoice.type} · {invoice.customer || L('walkIn', 'Walk-in customer')}
              {invoice.dueDate ? ` · ${L('dueDate', 'Due date')} ${day(invoice.dueDate)}` : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={load} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50">
            <RefreshCw size={15} /> {L('refresh', 'Refresh')}
          </button>
          {canCancel && invoice.status !== 'Cancelled' && (
            <button onClick={cancelInvoice} disabled={busy} className="flex items-center gap-1.5 px-4 py-2 text-sm text-red-700 border border-red-200 rounded-lg hover:bg-red-50 disabled:opacity-60">
              <XCircle size={15} /> {L('cancelInvoice', 'Cancel invoice')}
            </button>
          )}
        </div>
      </div>

      {actionError && <div className="px-4 py-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{actionError}</div>}
      {invoice.cancelReason && (
        <div className="px-4 py-3 text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-lg">
          {L('cancelledBecause', 'Cancelled')}: {invoice.cancelReason}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="text-xs text-gray-500 mb-1">{L('total', 'Total')}</div>
          <div className="text-lg font-bold text-gray-900">{money(invoice.total)}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="text-xs text-gray-500 mb-1">{L('collected', 'Collected')}</div>
          <div className="text-lg font-bold text-gray-900">{money(invoice.collected)}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="text-xs text-gray-500 mb-1">{L('open', 'Still open')}</div>
          <div className="text-lg font-bold text-gray-900">{money(invoice.open)}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="text-xs text-gray-500 mb-1">{L('returned', 'Returned')}</div>
          <div className="text-lg font-bold text-gray-900">{money(invoice.returned)}</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 text-sm font-semibold text-gray-800">{L('items', 'Products')}</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-500 bg-gray-50">
                <th className="px-4 py-2 font-medium">{L('product', 'Product')}</th>
                <th className="px-4 py-2 font-medium">{L('sku', 'SKU')}</th>
                <th className="px-4 py-2 font-medium">{L('qty', 'Qty')}</th>
                <th className="px-4 py-2 font-medium">{L('price', 'Price')}</th>
                <th className="px-4 py-2 font-medium">{L('discount', 'Discount')}</th>
                <th className="px-4 py-2 font-medium">{L('lineTotal', 'Line total')}</th>
                <th className="px-4 py-2 font-medium">{L('returned', 'Returned')}</th>
                <th className="px-4 py-2 font-medium">{L('returnable', 'Can still return')}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it, i) => (
                <tr key={`${it.productId}-${i}`} className="border-t border-gray-100">
                  <td className="px-4 py-2 text-gray-800">{it.name}</td>
                  <td className="px-4 py-2 text-gray-500">{it.sku}</td>
                  <td className="px-4 py-2 text-gray-700">{num(it.quantity)}</td>
                  <td className="px-4 py-2 text-gray-700">{num(it.unitPrice)} {it.currency}</td>
                  <td className="px-4 py-2 text-gray-700">{Number(it.discountPercent) ? `${num(it.discountPercent)}%` : '—'}</td>
                  <td className="px-4 py-2 text-gray-800">{num(it.lineTotal)} {it.currency}</td>
                  <td className="px-4 py-2 text-gray-700">{num(it.returnedQty || 0)}</td>
                  <td className="px-4 py-2 text-gray-700">{num(it.returnableQty || 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 text-sm font-semibold text-gray-800">{L('payments', 'Payments')}</div>
        {payments.length === 0 ? (
          <div className="px-4 py-6 text-sm text-gray-500">{L('noPayments', 'Nothing has been paid on this invoice yet.')}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 bg-gray-50">
                  <th className="px-4 py-2 font-medium">{L('reference', 'Reference')}</th>
                  <th className="px-4 py-2 font-medium">{L('date', 'Date')}</th>
                  <th className="px-4 py-2 font-medium">{L('cashbox', 'Cashbox')}</th>
                  <th className="px-4 py-2 font-medium">{L('amount', 'Amount')}</th>
                  <th className="px-4 py-2 font-medium">{L('notes', 'Notes')}</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} className="border-t border-gray-100">
                    <td className="px-4 py-2 text-gray-800">{p.number}</td>
                    <td className="px-4 py-2 text-gray-600">{day(p.date)}</td>
                    <td className="px-4 py-2 text-gray-600">{cashboxName(p.cashboxId) || '—'}</td>
                    <td className="px-4 py-2 text-gray-800">{num(p.amount)} {p.currency}</td>
                    <td className="px-4 py-2 text-gray-500">{p.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-800">{L('customerStatement', 'Customer statement')}</span>
          {statement && (
            <span className="text-xs text-gray-500">
              {L('balance', 'Balance')}: {money(statement.summary?.currentBalances)}
            </span>
          )}
        </div>
        {entries.length === 0 ? (
          <div className="px-4 py-6 text-sm text-gray-500">{L('noStatement', 'No statement entries for this customer.')}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 bg-gray-50">
                  <th className="px-4 py-2 font-medium">{L('date', 'Date')}</th>
                  <th className="px-4 py-2 font-medium">{L('kind', 'Kind')}</th>
                  <th className="px-4 py-2 font-medium">{L('reference', 'Reference')}</th>
                  <th className="px-4 py-2 font-medium">{L('status', 'Status')}</th>
                  <th className="px-4 py-2 font-medium">{L('amount', 'Amount')}</th>
                  <th className="px-4 py-2 font-medium">{L('remaining', 'Remaining')}</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((en, i) => (
                  <tr key={`${en.referenceNumber}-${i}`} className="border-t border-gray-100">
                    <td className="px-4 py-2 text-gray-600">{day(en.date)}</td>
                    <td className="px-4 py-2 text-gray-700">{en.entryType}</td>
                    <td className="px-4 py-2 text-gray-800">{en.referenceNumber}</td>
                    <td className="px-4 py-2 text-gray-600">{en.status || '—'}</td>
                    <td className="px-4 py-2 text-gray-800">{entryAmount(en)}</td>
                    <td className="px-4 py-2 text-gray-600">{en.remaining ? money(en.remaining) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
