import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Printer, RefreshCw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { api, errorText } from '../lib/api';
import { fmtAmount, moneyText } from '../lib/money';

// The customer or supplier statement on its own page, with the same entry rules as the API:
// invoices and openings carry amounts, payments and collections carry payment/settled,
// returns carry totals. Money is never added across USD and Kz.
const money = (p) => moneyText(p ? p.usd : 0, p ? p.kz : 0);
const num = (v) => fmtAmount(v);
const day = (d) => (d ? String(d).slice(0, 10) : '—');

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

// A supplier line is one effect in one currency: what we owe (+) or what we paid (-).
const supplierAmount = (en) => {
  if (!en.currency) return '—';
  const sign = Number(en.effect) < 0 ? '-' : '';
  const value = Math.abs(Number(en.effect) || 0);
  const paidIn = en.paidIn && en.paidIn !== en.currency ? ` (${num(en.paidAmount)} ${en.paidIn})` : '';
  return `${sign}${num(value)} ${en.currency}${paidIn}`;
};

export default function Statement() {
  const { party, id } = useParams();
  const { t, lang } = useLanguage();
  const { user } = useAuth();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);
  const isSupplier = party === 'suppliers';
  const base = isSupplier ? '/suppliers' : '/customers';

  const [partyRow, setPartyRow] = useState(null);
  const [statement, setStatement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = [];
      if (from) qs.push(`from=${encodeURIComponent(from)}`);
      if (to) qs.push(`to=${encodeURIComponent(to)}`);
      const [p, s] = await Promise.all([
        api.get(`${base}/${id}`),
        api.get(`${base}/${id}/statement${qs.length ? `?${qs.join('&')}` : ''}`),
      ]);
      setPartyRow(p.data || null);
      // The customer statement answers { data: { entries, summary } }; the supplier one answers
      // { supplier, summary, data: [lines] }, so its own body is the statement.
      // An array also answers .entries (the iterator method), so the array case is checked first.
      const wrapped = s && s.data && !Array.isArray(s.data) && (s.data.entries || s.data.summary || s.data.customer || s.data.supplier);
      const body = wrapped ? s.data : s;
      setStatement(body || null);
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setLoading(false);
    }
  }, [base, id, from, to, lang]);

  useEffect(() => { load(); }, [load]);

  if (loading && !statement) {
    return <div className="p-10 flex items-center justify-center gap-2 text-sm text-gray-500"><Loader2 size={16} className="animate-spin" /> {L('loading', 'Loading…')}</div>;
  }

  // The two statements answer with different shapes: customers send entries with per-currency
  // amounts, suppliers send a ledger of lines with one effect each and a running balance.
  const entries = statement ? (isSupplier ? statement.data || [] : statement.entries || []) : [];
  const summary = statement ? statement.summary || {} : {};
  const balances = isSupplier
    ? (summary.currentBalance || (partyRow && partyRow.balances) || null)
    : (summary.currentBalances || summary.balances || (partyRow && partyRow.balances) || null);
  const credit = summary.creditBalances || (partyRow && partyRow.creditBalances) || null;
  const limits = summary.creditLimits || (partyRow && partyRow.creditLimits) || null;
  const name = (partyRow && partyRow.name) || (statement && statement.customer && statement.customer.name) || (statement && statement.supplier && statement.supplier.name) || '';

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3">
          <Link to="/reports" className="p-2 text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-gray-900">{name || L('statement', 'Statement')}</h1>
            <p className="text-sm text-gray-500">
              {isSupplier ? L('supplierStatement', 'Supplier statement') : L('customerStatement', 'Customer statement')}
              {partyRow && partyRow.code ? ` · ${partyRow.code}` : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={load} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50">
            <RefreshCw size={15} /> {L('refresh', 'Refresh')}
          </button>
          <button onClick={() => window.print()} className="flex items-center gap-1.5 px-4 py-2 text-sm text-white bg-teal-600 rounded-lg hover:bg-teal-700">
            <Printer size={15} /> {L('print', 'Print')}
          </button>
        </div>
      </div>

      {error && <div className="px-4 py-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{error}</div>}

      <div className="no-print bg-white rounded-xl border border-gray-200 p-4 flex flex-wrap items-end gap-3">
        <label className="text-sm text-gray-600">
          <span className="block mb-1 text-xs text-gray-500">{L('from', 'From')}</span>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="px-3 py-2 text-sm border border-gray-200 rounded-lg" />
        </label>
        <label className="text-sm text-gray-600">
          <span className="block mb-1 text-xs text-gray-500">{L('to', 'To')}</span>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="px-3 py-2 text-sm border border-gray-200 rounded-lg" />
        </label>
        <button onClick={load} className="px-4 py-2 text-sm text-white bg-teal-600 rounded-lg hover:bg-teal-700">{L('apply', 'Apply')}</button>
        {(from || to) && (
          <button onClick={() => { setFrom(''); setTo(''); }} className="px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">{L('clear', 'Clear')}</button>
        )}
      </div>

      <div className="print-keep grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="text-xs text-gray-500 mb-1">{isSupplier ? L('weOwe', 'We owe') : L('balance', 'Balance')}</div>
          <div className="text-lg font-bold text-gray-900">{money(balances)}</div>
        </div>
        {isSupplier ? (
          <>
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="text-xs text-gray-500 mb-1">{L('charged', 'Charged')}</div>
              <div className="text-lg font-bold text-gray-900">{money(summary.charged)}</div>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="text-xs text-gray-500 mb-1">{L('paid', 'Paid')}</div>
              <div className="text-lg font-bold text-gray-900">{money(summary.paid)}</div>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="text-xs text-gray-500 mb-1">{L('advance', 'Advance paid')}</div>
              <div className="text-lg font-bold text-gray-900">{money(summary.advance)}</div>
            </div>
          </>
        ) : (
          <>
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="text-xs text-gray-500 mb-1">{L('credit', 'Credit')}</div>
              <div className="text-lg font-bold text-gray-900">{money(credit)}</div>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="text-xs text-gray-500 mb-1">{L('creditLimit', 'Credit limit')}</div>
              <div className="text-lg font-bold text-gray-900">{limits ? money(limits) : '—'}</div>
            </div>
          </>
        )}
      </div>

      <div className="print-card bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="no-print px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-800">{L('entries', 'Entries')}</span>
          <span className="text-xs text-gray-500">{entries.length} {entries.length === 1 ? L('row', 'row') : L('rows', 'rows')}</span>
        </div>
        {entries.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">{L('noStatement', 'Nothing on this statement yet.')}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="print-table w-full text-sm">
              <thead>
                {/* A thead repeats on every printed page, so the company and party block rides with it. */}
                <tr className="print-only print-head-row">
                  <th colSpan={7} className="print-head">
                    <div className="print-company">{(user && user.companyName) || 'DEFAULT'}</div>
                    <div className="print-meta">
                      {(isSupplier
                        ? (lang === 'ar' ? 'كشف حساب مورد' : 'Supplier statement')
                        : (lang === 'ar' ? 'كشف حساب عميل' : 'Customer statement'))}
                      {name ? ` · ${name}` : ''}{partyRow && partyRow.code ? ` · ${partyRow.code}` : ''}
                    </div>
                    <div className="print-meta">
                      {lang === 'ar' ? 'الفترة' : 'Period'}: {from || (lang === 'ar' ? 'البداية' : 'beginning')} — {to || (lang === 'ar' ? 'اليوم' : 'today')}
                      {' · '}{lang === 'ar' ? 'طُبع في' : 'Printed'}: {new Date().toISOString().slice(0, 10)}
                    </div>
                  </th>
                </tr>
                <tr className="text-left text-xs text-gray-500 bg-gray-50">
                  <th className="px-4 py-2 font-medium">{L('date', 'Date')}</th>
                  <th className="px-4 py-2 font-medium">{L('kind', 'Kind')}</th>
                  <th className="px-4 py-2 font-medium">{L('reference', 'Reference')}</th>
                  <th className="px-4 py-2 font-medium">{L('status', 'Status')}</th>
                  <th className="px-4 py-2 font-medium">{L('amount', 'Amount')}</th>
                  <th className="px-4 py-2 font-medium">{isSupplier ? L('runningBalance', 'Running balance') : L('remaining', 'Remaining')}</th>
                  <th className="px-4 py-2 font-medium">{L('notes', 'Notes')}</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((en, i) => (
                  <tr key={`${en.referenceNumber}-${i}`} className="border-t border-gray-100">
                    <td className="px-4 py-2 text-gray-600">{day(en.date)}</td>
                    <td className="px-4 py-2 text-gray-700">{en.entryType}</td>
                    <td className="px-4 py-2 text-gray-800">{en.referenceNumber}</td>
                    <td className="px-4 py-2 text-gray-600">{en.status || '—'}</td>
                    <td className="px-4 py-2 text-gray-800">{isSupplier ? supplierAmount(en) : entryAmount(en)}</td>
                    <td className="px-4 py-2 text-gray-600">
                      {isSupplier ? (en.runningBalance ? money(en.runningBalance) : '—') : (en.remaining ? money(en.remaining) : '—')}
                    </td>
                    <td className="px-4 py-2 text-gray-500">{en.notes || en.user || '—'}</td>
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
