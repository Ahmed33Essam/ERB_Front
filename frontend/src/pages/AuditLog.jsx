import { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, RefreshCw, Search } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';

// The audit log: one row per action taken in the company, who took it and as what role.
// SUPER_ADMIN only, which is why it sits apart from the day-to-day screens.
const PAGE_SIZE = 10;
// The backend caps one page at 200 rows, so the export walks the pages to carry every row the filters match.
const EXPORT_PAGE_SIZE = 200;

// The action codes, the roles and the period labels arrive from the backend in English. These are the
// names shown on the Arabic page; an unknown value keeps whatever the API sent.
const AR_ACTIONS = {
  CREATE: 'إنشاء', UPDATE: 'تعديل', DELETE: 'حذف', CANCEL: 'إلغاء', POST: 'ترحيل',
  CONVERT: 'تحويل', RECEIVE: 'استلام', TRANSFER: 'تحويل مخزون', DISCARD: 'تجاهل',
  LOGIN: 'دخول', LOGOUT: 'خروج', EXPORT: 'تصدير', IMPORT: 'استيراد',
  ADJUST: 'تسوية', PAYMENT: 'دفعة', COLLECTION: 'تحصيل', REFUND: 'استرداد',
  RESOLVE: 'تسوية فرق', STATUS_CHANGE: 'تغيير حالة', SETTLE: 'تسوية',
  REVERSE: 'عكس القيد', OVERRIDE: 'تجاوز', APPLY_CREDIT: 'تطبيق رصيد',
  CREDIT_ADD: 'إضافة رصيد', CREDIT_DEDUCT: 'خصم رصيد', REPLACE_DAMAGED: 'استبدال تالف',
  AI_CALL: 'طلب من المساعد',
};
const AR_ROLES = {
  SUPER_ADMIN: 'مشرف أعلى', MANAGER: 'مدير', SALES: 'مبيعات', ACCOUNTANT: 'محاسب',
  WAREHOUSE: 'أمين مخزن', VIEWER: 'مشاهد',
};
const AR_PERIODS = { today: 'اليوم', '7d': 'آخر ٧ أيام', '30d': 'آخر ٣٠ يومًا', '90d': 'آخر ٩٠ يومًا' };
const dayTime = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  const date = d.toISOString().slice(0, 10);
  const time = d.toISOString().slice(11, 16);
  return `${date} ${time}`;
};

export default function AuditLog() {
  const { t, lang } = useLanguage();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);

  const [meta, setMeta] = useState({ types: [], actions: [], users: [], periods: [] });
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [exporting, setExporting] = useState(false);

  const [period, setPeriod] = useState('30d');
  const [type, setType] = useState('');
  const [action, setAction] = useState('');
  const [user, setUser] = useState('');
  const [currency, setCurrency] = useState('');
  const [q, setQ] = useState('');

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await api.get('/audit-logs/meta');
        if (alive) setMeta(res.data || { types: [], actions: [], users: [], periods: [] });
      } catch (err) {
        if (alive) setError(errorText(err, lang));
      }
    })();
    return () => { alive = false; };
  }, [lang]);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('limit', String(PAGE_SIZE));
    if (period && period !== 'all') params.set('period', period);
    if (type) params.set('type', type);
    if (action) params.set('action', action);
    if (user) params.set('user', user);
    if (currency) params.set('currency', currency);
    if (q.trim()) params.set('q', q.trim());
    return params.toString();
  }, [page, period, type, action, user, currency, q]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/audit-logs?${query}`);
      setRows((res.data || []).map((r) => ({
        ...r,
        time: dayTime(r.timestamp),
        // The page reads in either language, so the type name follows the chosen one.
        typeName: lang === 'ar' ? (r.typeAr || r.type) : (r.type || r.typeCode),
        amountText: r.amount === null || r.amount === undefined
          ? '—'
          : `${fmtAmount(r.amount)}${r.currency ? ` ${r.currency}` : ''}`,
        // The backend now keeps the reason in both languages: the Arabic sentence when the page is in Arabic,
        // and the sentence the action was recorded with otherwise. Older rows fall back to whichever exists.
        reasonText: (lang === 'ar' ? (r.reasonAr || r.reason) : (r.reason || r.reasonAr)) || '—',
        userText: r.userName || '—',
        actionText: lang === 'ar' ? (AR_ACTIONS[String(r.action || '').toUpperCase()] || r.action) : r.action,
        roleText: r.userRole ? (lang === 'ar' ? (AR_ROLES[String(r.userRole).toUpperCase()] || String(r.userRole).replace(/_/g, ' ')) : String(r.userRole).replace(/_/g, ' ')) : '—',
        partyText: r.party || '—',
        referenceText: r.reference || '—',
      })));
      setTotal(Number(res.total) || 0);
      setPages(Number(res.pages) || 1);
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setLoading(false);
    }
  }, [query, lang]);

  useEffect(() => { load(); }, [load]);

  const reset = () => {
    setPeriod('30d'); setType(''); setAction(''); setUser(''); setCurrency(''); setQ(''); setPage(1);
  };

  const columns = [
    { header: L('time', 'Time'), accessor: 'time' },
    { header: L('recordType', 'Record'), accessor: 'typeName' },
    { header: L('action', 'Action'), accessor: 'actionText', render: (row) => <StatusBadge status={row.action} label={row.actionText} /> },
    { header: L('reference', 'Reference'), accessor: 'referenceText', render: (row) => <span className="font-medium text-teal-600">{row.referenceText}</span> },
    { header: L('party', 'Party'), accessor: 'partyText' },
    { header: L('amount', 'Amount'), accessor: 'amountText', align: 'right' },
    { header: L('user', 'User'), accessor: 'userText' },
    { header: L('role', 'Role'), accessor: 'roleText' },
    // The reason is a sentence, so it wraps instead of stretching the table past the card and getting cut off.
    { header: L('reason', 'Reason'), accessor: 'reasonText', wrap: true },
  ];

  // The export carries every row the filters match, not just the page on screen: it asks the backend for
  // the same filters in pages of 200 and writes them all, in the language the page is set to.
  const exportCsv = async () => {
    setExporting(true);
    try {
      const params = new URLSearchParams(query);
      params.delete('page');
      params.set('limit', String(EXPORT_PAGE_SIZE));
      const all = [];
      let p = 1;
      let pageCount = 1;
      do {
        params.set('page', String(p));
        const res = await api.get(`/audit-logs?${params.toString()}`);
        const batch = res.data || [];
        all.push(...batch);
        pageCount = Number(res.pages) || 1;
        p += 1;
      } while (p <= pageCount && all.length < (Number(pageCount) * EXPORT_PAGE_SIZE));
      const head = columns.map((c) => c.header).concat([L('currency', 'Currency')]);
      const lines = all.map((r) => [
        dayTime(r.timestamp),
        lang === 'ar' ? (r.typeAr || r.type) : (r.type || r.typeCode),
        lang === 'ar' ? (AR_ACTIONS[String(r.action || '').toUpperCase()] || r.action) : r.action,
        r.reference || '',
        r.party || '',
        r.amount === null || r.amount === undefined ? '' : fmtAmount(r.amount),
        r.currency || '',
        r.userName || '',
        r.userRole ? (lang === 'ar' ? (AR_ROLES[String(r.userRole).toUpperCase()] || String(r.userRole).replace(/_/g, ' ')) : String(r.userRole).replace(/_/g, ' ')) : '',
        lang === 'ar' ? (r.reasonAr || r.reason || '') : (r.reason || r.reasonAr || ''),
      ]);
      const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const csv = [head, ...lines].map((l) => l.map(esc).join(',')).join('\n');
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `audit-log-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      setToast(`${L('exportSuccess', 'Exported')} — ${all.length}`);
    } catch (err) {
      setToast(errorText(err, lang));
    } finally {
      setExporting(false);
    }
  };

  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900">{L('auditLog', 'Audit Log')}</h1>
            <button onClick={load} title={L('refresh', 'Refresh')} className="text-gray-400 hover:text-teal-600 transition-colors">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
          <p className="text-sm text-gray-500 mt-0.5">{L('auditLogSubtitle', 'Every action taken in the company, and who took it')}</p>
        </div>
        <button onClick={exportCsv} disabled={exporting || total === 0} title={L('exportAll', 'Exports every row the filters match')} className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all disabled:opacity-50">
          <Download className="w-4 h-4" />
          {exporting ? L('exporting', 'Exporting…') : L('export', 'Export')}
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
          <select value={period} onChange={(e) => { setPeriod(e.target.value); setPage(1); }} className="input-field">
            {(meta.periods || []).map((p) => (
              <option key={p.value} value={p.value}>{lang === 'ar' ? (AR_PERIODS[p.value] || p.label) : p.label}</option>
            ))}
            <option value="all">{L('allTime', 'All time')}</option>
          </select>
          <select value={type} onChange={(e) => { setType(e.target.value); setPage(1); }} className="input-field">
            <option value="">{L('allRecords', 'All records')}</option>
            {(meta.types || []).map((x) => (
              <option key={x.code} value={x.code}>{lang === 'ar' ? (x.labelAr || x.label) : x.label}</option>
            ))}
          </select>
          <select value={action} onChange={(e) => { setAction(e.target.value); setPage(1); }} className="input-field">
            <option value="">{L('allActions', 'All actions')}</option>
            {(meta.actions || []).map((a) => <option key={a} value={a}>{lang === 'ar' ? (AR_ACTIONS[String(a).toUpperCase()] || a) : a}</option>)}
          </select>
          <select value={user} onChange={(e) => { setUser(e.target.value); setPage(1); }} className="input-field">
            <option value="">{L('allUsers', 'All users')}</option>
            {(meta.users || []).map((u) => <option key={u.id} value={u.id}>{u.name || u.id}</option>)}
          </select>
          <select value={currency} onChange={(e) => { setCurrency(e.target.value); setPage(1); }} className="input-field">
            <option value="">{L('allCurrencies', 'All currencies')}</option>
            <option value="USD">USD</option>
            <option value="Kz">Kz</option>
          </select>
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute top-1/2 -translate-y-1/2 left-3" />
            <input
              type="text"
              value={q}
              onChange={(e) => { setQ(e.target.value); setPage(1); }}
              placeholder={L('searchAudit', 'Reference, party or reason')}
              className="input-field pl-9"
            />
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
          <span>{L('showing', 'Showing')} {from}–{to} {L('of', 'of')} {total}</span>
          <button onClick={reset} className="text-teal-600 font-medium hover:text-teal-700">{L('clearFilters', 'Clear filters')}</button>
        </div>
      </div>

      {error ? (
        <div className="bg-white rounded-xl border border-gray-200 p-6 text-center text-sm text-red-600">
          <div className="flex items-center justify-center gap-2">
            {error}
            <button onClick={load} className="inline-flex items-center gap-1 font-medium text-teal-600">
              <RefreshCw className="w-3.5 h-3.5" /> {L('retry', 'Retry')}
            </button>
          </div>
        </div>
      ) : loading ? (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
          <span className="inline-block w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-3 opacity-0 animate-slide-up">
          <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {columns.map((c) => (
                    <th key={c.header} className={`py-3 px-3 font-medium text-gray-500 whitespace-nowrap ${c.align === 'right' ? 'text-right' : 'text-left'}`}>{c.header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={columns.length} className="py-10 text-center text-gray-400">{L('noAuditRows', 'No entries match these filters.')}</td>
                  </tr>
                ) : rows.map((row) => (
                  <tr key={row.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/60">
                    {columns.map((c) => (
                      <td key={c.header} className={`py-3 px-3 ${c.wrap ? 'whitespace-normal max-w-[300px]' : 'whitespace-nowrap'} ${c.align === 'right' ? 'text-right tabular-nums' : 'text-gray-700'}`}>
                        {c.render ? c.render(row) : row[c.accessor]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between bg-white rounded-xl border border-gray-200 px-4 py-3 text-sm">
            <span className="text-gray-500">{L('page', 'Page')} {page} {L('of', 'of')} {pages}</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"
              >
                {L('previous', 'Previous')}
              </button>
              <button
                onClick={() => setPage((p) => Math.min(pages, p + 1))}
                disabled={page >= pages}
                className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"
              >
                {L('next', 'Next')}
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast message={toast} show={!!toast} onClose={() => setToast('')} />
    </div>
  );
}
