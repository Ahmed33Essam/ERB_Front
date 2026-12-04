import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Loader2, RefreshCw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount, moneyText } from '../lib/money';

// Money is always two amounts, USD and Kz, shown apart and never added together.
const money = (p) => moneyText(p ? p.usd : 0, p ? p.kz : 0);
const num = (v) => fmtAmount(v);

const yesNo = (v) => (v ? 'Yes' : 'No');
const dash = (v) => (v === null || v === undefined || v === '' ? '—' : String(v));

// One entry per catalog card: which endpoint fills it, the summary strip above the table,
// and the table columns. Every shape here was read from the API, not guessed.
// The two statement cards need a party first; they open on their own page.
const STATEMENT_PARTY = { 'customer-statement': 'customers', 'supplier-statement': 'suppliers' };

const VIEWERS = {
  'sales-by-period': {
    path: '/reports/sales',
    dated: true,
    summary: (r) => [
      ['Net sales', money(r.summary?.total)],
      ['Collected', money(r.summary?.collected)],
      ['Still open', money(r.summary?.open)],
      ['Gross before returns', money(r.summary?.grossTotal)],
      ['Returned', money(r.summary?.returned)],
      ['Invoices', dash(r.summary?.invoices)],
    ],
    rows: (r) => r.groups || [],
    columns: [
      { header: 'Period', value: (g) => g.key },
      { header: 'Invoices', value: (g) => dash(g.invoices) },
      { header: 'Sales USD', value: (g) => num(g.salesUsd) },
      { header: 'Sales Kz', value: (g) => num(g.salesKz) },
      { header: 'Returns USD', value: (g) => num(g.returnsUsd) },
      { header: 'Returns Kz', value: (g) => num(g.returnsKz) },
      { header: 'Net USD', value: (g) => num(g.totalUsd) },
      { header: 'Net Kz', value: (g) => num(g.totalKz) },
    ],
  },
  'expenses-by-category': {
    path: '/reports/expenses',
    dated: true,
    summary: (r) => [
      ['Total expenses', money(r.summary)],
      ['Categories', dash(Object.keys(r.byCategory || {}).length)],
    ],
    rows: (r) => Object.entries(r.byCategory || {}).map(([category, v]) => ({ category, ...v })),
    columns: [
      { header: 'Category', value: (g) => g.category },
      { header: 'Entries', value: (g) => dash(g.count) },
      { header: 'USD', value: (g) => num(g.usd) },
      { header: 'Kz', value: (g) => num(g.kz) },
    ],
  },
  'cashbox-movements': {
    path: '/reports/cashbox-movements',
    dated: true,
    summary: (r) => [['Movements', dash((r.data || []).length)]],
    rows: (r) => r.data || [],
    columns: [
      { header: 'Date', value: (m) => String(m.date || '').slice(0, 10) },
      { header: 'Cashbox', value: (m) => m.cashbox || m.cashboxName || '' },
      { header: 'Direction', value: (m) => (m.direction === 'IN' ? 'In' : 'Out') },
      { header: 'Amount', value: (m) => `${num(m.amount)} ${m.currency || ''}`.trim() },
      { header: 'Category', value: (m) => dash(m.category) },
      { header: 'Reason', value: (m) => dash(m.reason) },
      { header: 'Reference', value: (m) => dash(m.referenceNumber) },
      { header: 'User', value: (m) => dash(m.user) },
    ],
  },
  'inventory-at-cost': {
    path: '/reports/inventory-valuation',
    summary: (r) => [
      ['Products', dash(r.productsCount)],
      ['Value at cost', money(r.totals)],
      ['Below minimum', dash(r.belowMinimum)],
    ],
    rows: (r) => r.rows || [],
    columns: [
      { header: 'Product', value: (p) => p.name },
      { header: 'SKU', value: (p) => dash(p.sku) },
      { header: 'Category', value: (p) => dash(p.category) },
      { header: 'Warehouse', value: (p) => dash(p.warehouseName) },
      { header: 'Quantity', value: (p) => num(p.quantity) },
      { header: 'Unit cost', value: (p) => `${num(p.unitCost)} ${p.currency || ''}`.trim() },
      { header: 'Value', value: (p) => `${num(p.value)} ${p.currency || ''}`.trim() },
    ],
  },
  'customer-debts': {
    path: '/reports/party-balances?party=customers',
    summary: (r) => [
      ['Customers owe us', money(r.summary?.customersOweUs)],
      ['We owe customers', money(r.summary?.weOweCustomers)],
      ['Customers with a debt', dash(r.summary?.customersWithDebt)],
      ['Overdue more than 30 days', dash(r.summary?.overdueMoreThan30)],
    ],
    rows: (r) => r.customers || [],
    columns: [
      { header: 'Code', value: (c) => dash(c.code) },
      { header: 'Customer', value: (c) => c.name },
      { header: 'Type', value: (c) => dash(c.type) },
      { header: 'Balance', value: (c) => money(c.balance) },
      { header: 'Credit limit', value: (c) => money(c.credit) },
      { header: 'Last payment', value: (c) => dash(c.lastPayment) },
      { header: 'Days since payment', value: (c) => dash(c.daysSincePayment) },
      { header: 'Overdue', value: (c) => yesNo(c.overdue) },
    ],
  },
  'supplier-debts': {
    path: '/reports/party-balances?party=suppliers',
    summary: (r) => [
      ['We owe suppliers', money(r.summary?.weOweSuppliers)],
      ['Suppliers', dash((r.suppliers || []).length)],
    ],
    rows: (r) => r.suppliers || [],
    columns: [
      { header: 'Code', value: (s) => dash(s.code) },
      { header: 'Supplier', value: (s) => s.name },
      { header: 'Type', value: (s) => dash(s.type) },
      { header: 'Balance', value: (s) => money(s.balance) },
      { header: 'Advance paid', value: (s) => money(s.advance) },
      { header: 'Last payment', value: (s) => dash(s.lastPayment) },
      { header: 'Days since payment', value: (s) => dash(s.daysSincePayment) },
    ],
  },
};

function downloadCsv(name, columns, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const text = [columns.map((c) => esc(c.header)).join(','), ...rows.map((row) => columns.map((c) => esc(c.value(row))).join(','))].join('\n');
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8;' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${name}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Reports() {
  const { t, lang } = useLanguage();
  // The language bundle is a plain map; a missing key falls back to English.
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);
  const navigate = useNavigate();
  const [parties, setParties] = useState([]);
  const [partyId, setPartyId] = useState('');
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [active, setActive] = useState(null);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [report, setReport] = useState(null);
  const [reportError, setReportError] = useState('');
  const [reportLoading, setReportLoading] = useState(false);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/reports');
      setCards(res.data || []);
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => { loadCatalog(); }, [loadCatalog]);

  const viewer = active ? VIEWERS[active.key] : null;
  const statementParty = active ? STATEMENT_PARTY[active.key] : null;

  useEffect(() => {
    if (!statementParty) return;
    let alive = true;
    api.get(`/${statementParty}`)
      .then((res) => { if (alive) setParties(res.data || []); })
      .catch(() => { /* the picker stays empty and says so */ });
    return () => { alive = false; };
  }, [statementParty]);

  const loadReport = useCallback(async () => {
    if (!viewer) return;
    setReportLoading(true);
    setReportError('');
    try {
      const qs = [];
      if (viewer.dated) {
        if (from) qs.push(`from=${encodeURIComponent(from)}`);
        if (to) qs.push(`to=${encodeURIComponent(to)}`);
      }
      const url = viewer.path + (qs.length ? `${viewer.path.includes('?') ? '&' : '?'}${qs.join('&')}` : '');
      const res = await api.get(url);
      // Cashbox movements carry only the box id; the box list supplies the name.
      if (active && active.key === 'cashbox-movements') {
        try {
          const boxes = await api.get('/cashboxes');
          const names = {};
          (boxes.data || []).forEach((b) => { names[b.id] = b.name; });
          (res.data || []).forEach((m) => { m.cashbox = names[m.cashboxId] || ''; });
        } catch (e) {
          // The table still lists every movement, just without the box name.
        }
      }
      setReport(res);
    } catch (err) {
      setReport(null);
      setReportError(errorText(err, lang));
    } finally {
      setReportLoading(false);
    }
  }, [viewer, active, from, to, lang]);

  useEffect(() => {
    if (active) loadReport();
  }, [active, loadReport]);

  const rows = useMemo(() => (report && viewer ? viewer.rows(report) : []), [report, viewer]);
  const summary = useMemo(() => (report && viewer ? viewer.summary(report) : []), [report, viewer]);

  const title = (card) => (lang === 'ar' && card.titleAr ? card.titleAr : card.title);

  if (active) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <button onClick={() => { setActive(null); setReport(null); }} className="p-2 text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50">
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-900">{title(active)}</h1>
              <p className="text-sm text-gray-500">
                {statementParty
                  ? L('statementPick', 'Choose who the statement is for, then open it.')
                  : viewer
                    ? L('reportDataLive', 'Figures come from your own invoices, expenses and stock.')
                    : L('reportSoon', 'This report has no view yet.')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={loadReport} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50">
              <RefreshCw size={15} /> {L('refresh', 'Refresh')}
            </button>
            {viewer && rows.length > 0 && (
              <button onClick={() => downloadCsv(active.key, viewer.columns, rows)} className="flex items-center gap-1.5 px-4 py-2 text-sm text-white bg-teal-600 rounded-lg hover:bg-teal-700">
                <Download size={15} /> {L('exportCsv', 'Export CSV')}
              </button>
            )}
          </div>
        </div>

        {statementParty ? (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <p className="text-sm text-gray-600 mb-4">
              {statementParty === 'customers'
                ? L('pickCustomer', 'Pick the customer whose statement you want.')
                : L('pickSupplier', 'Pick the supplier whose statement you want.')}
            </p>
            <div className="flex flex-wrap items-end gap-3">
              <label className="text-sm text-gray-600">
                <span className="block mb-1 text-xs text-gray-500">{statementParty === 'customers' ? L('customer', 'Customer') : L('supplier', 'Supplier')}</span>
                <select value={partyId} onChange={(e) => setPartyId(e.target.value)} className="px-3 py-2 text-sm border border-gray-200 rounded-lg min-w-[260px]">
                  <option value="">{L('choose', 'Choose')}…</option>
                  {parties.map((p) => <option key={p.id} value={p.id}>{p.name}{p.code ? ` (${p.code})` : ''}</option>)}
                </select>
              </label>
              <button
                onClick={() => partyId && navigate(`/statements/${statementParty}/${partyId}`)}
                disabled={!partyId}
                className="px-4 py-2 text-sm text-white bg-teal-600 rounded-lg hover:bg-teal-700 disabled:opacity-50"
              >
                {L('open', 'Open')}
              </button>
            </div>
          </div>
        ) : !viewer ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-500">
            {L('statementSoon', 'This report has no view yet.')}
          </div>
        ) : (
          <>
            {viewer.dated && (
              <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4 flex flex-wrap items-end gap-3">
                <label className="text-sm text-gray-600">
                  <span className="block mb-1 text-xs text-gray-500">{L('from', 'From')}</span>
                  <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="px-3 py-2 text-sm border border-gray-200 rounded-lg" />
                </label>
                <label className="text-sm text-gray-600">
                  <span className="block mb-1 text-xs text-gray-500">{L('to', 'To')}</span>
                  <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="px-3 py-2 text-sm border border-gray-200 rounded-lg" />
                </label>
                <button onClick={loadReport} className="px-4 py-2 text-sm text-white bg-teal-600 rounded-lg hover:bg-teal-700">{L('apply', 'Apply')}</button>
                {(from || to) && (
                  <button onClick={() => { setFrom(''); setTo(''); }} className="px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">{L('clear', 'Clear')}</button>
                )}
              </div>
            )}

            {reportError && <div className="mb-4 px-4 py-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{reportError}</div>}

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
              {summary.map(([label, value]) => (
                <div key={label} className="bg-white rounded-xl border border-gray-200 p-4">
                  <div className="text-xs text-gray-500 mb-1">{label}</div>
                  <div className="text-lg font-bold text-gray-900">{value}</div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-800">{L('details', 'Details')}</span>
                <span className="text-xs text-gray-500">{rows.length} {L('rows', 'rows')}</span>
              </div>
              {reportLoading ? (
                <div className="p-10 flex items-center justify-center text-gray-500 text-sm gap-2"><Loader2 size={16} className="animate-spin" /> {L('loading', 'Loading…')}</div>
              ) : rows.length === 0 ? (
                <div className="p-10 text-center text-sm text-gray-500">{L('nothingInPeriod', 'Nothing in this period.')}</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-gray-500 bg-gray-50">
                        {viewer.columns.map((c) => <th key={c.header} className="px-4 py-2 font-medium whitespace-nowrap">{c.header}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row, i) => (
                        <tr key={i} className="border-t border-gray-100">
                          {viewer.columns.map((c) => <td key={c.header} className="px-4 py-2 text-gray-700 whitespace-nowrap">{c.value(row)}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between gap-4 mb-5">
        <div>
          <h1 className="text-xl font-bold text-gray-900">{L('reports', 'Reports')}</h1>
          <p className="text-sm text-gray-500">{L('reportsSub', 'Every report reads the live data and keeps USD and Kz apart.')}</p>
        </div>
        <button onClick={loadCatalog} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50">
          <RefreshCw size={15} /> {L('refresh', 'Refresh')}
        </button>
      </div>

      {error && <div className="mb-4 px-4 py-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{error}</div>}

      {loading ? (
        <div className="p-10 flex items-center justify-center text-gray-500 text-sm gap-2"><Loader2 size={16} className="animate-spin" /> {L('loading', 'Loading…')}</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {cards.map((card) => {
            const ready = !!VIEWERS[card.key] || !!STATEMENT_PARTY[card.key];
            return (
              <button
                key={card.key}
                onClick={() => setActive(card)}
                className="text-left bg-white rounded-xl border border-gray-200 p-4 hover:border-teal-300 hover:shadow-sm transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-semibold text-gray-900">{title(card)}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${ready ? 'bg-teal-50 text-teal-700' : 'bg-gray-100 text-gray-500'}`}>
                    {ready ? L('ready', 'Live') : L('soon', 'Next')}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-1">
                  {(card.formats || []).map((f) => (
                    <span key={f} className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 uppercase">{f}</span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
