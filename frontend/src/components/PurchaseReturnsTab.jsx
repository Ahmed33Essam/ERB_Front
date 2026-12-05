import { useCallback, useEffect, useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import Toast from '../components/Toast';
import NewPurchaseReturnForm from './NewPurchaseReturnForm';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';

// Purchase returns: goods sent back to a supplier against a received purchase or container.
// A posted return lowers what we owe the supplier in the document's currency; cancelling it puts the
// debt back. The list is read from the backend, never assembled from a guess.
const day = (d) => (d ? String(d).slice(0, 10) : '');

export default function PurchaseReturnsTab() {
  const { t, lang } = useLanguage();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState('');
  const [cancelRow, setCancelRow] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelError, setCancelError] = useState('');
  const [cancelling, setCancelling] = useState(false);
  // Drafts live apart from the posted returns: they move no stock and no supplier balance until posted.
  const [drafts, setDrafts] = useState([]);
  const [draftError, setDraftError] = useState('');
  const [editDraft, setEditDraft] = useState(null);
  const [sourceNames, setSourceNames] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/purchase-returns');
      setRows((res.data || []).map((r) => ({
        ...r,
        dateText: day(r.date),
        sourceText: r.sourceNumber || '—',
        totalText: `${fmtAmount(r.totalAmount)} ${r.currency || ''}`.trim(),
        qtyText: fmtAmount(r.quantity),
        reasonText: r.reason || '—',
      })));
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setLoading(false);
    }
  }, [lang]);

  const loadDrafts = useCallback(async () => {
    setDraftError('');
    try {
      const [d, src] = await Promise.all([
        api.get('/purchase-returns/drafts?status=DRAFT'),
        api.get('/purchase-returns/sources?limit=200'),
      ]);
      setDrafts(d.data || []);
      setSourceNames(Object.fromEntries((src.data || []).map((x) => [x.id, x])));
    } catch (err) {
      setDraftError(errorText(err, lang));
    }
  }, [lang]);

  useEffect(() => { load(); loadDrafts(); }, [load, loadDrafts]);

  const postDraft = async (d) => {
    try {
      const res = await api.post(`/purchase-returns/drafts/${d.id}/post`);
      setToast(`${res?.data?.number || L('purchaseReturns', 'Purchase return')} — ${L('posted', 'posted')}`);
      load(); loadDrafts();
    } catch (err) {
      setToast(errorText(err, lang));
    }
  };

  const discardDraft = async (d) => {
    try {
      await api.post(`/purchase-returns/drafts/${d.id}/discard`);
      setToast(`${L('draft', 'Draft')} — ${L('discarded', 'discarded')}`);
      loadDrafts();
    } catch (err) {
      setToast(errorText(err, lang));
    }
  };

  const draftSource = (d) => sourceNames[d.sourceId] || {};
  const draftQty = (d) => (d.items || []).reduce((sum, i) => sum + (Number(i.quantity) || 0), 0);

  const openCancel = (row) => {
    setCancelRow(row);
    setCancelReason('');
    setCancelError('');
  };

  const confirmCancel = async () => {
    if (!cancelRow) return;
    if (!cancelReason.trim()) {
      setCancelError(L('cancelNeedsReason', 'Say why the return is cancelled.'));
      return;
    }
    setCancelling(true);
    try {
      await api.post(`/purchase-returns/${cancelRow.id}/cancel`, { reason: cancelReason.trim() });
      setToast(`${cancelRow.number} — ${L('cancelled', 'cancelled')}`);
      setCancelRow(null);
      load();
    } catch (err) {
      setCancelError(errorText(err, lang));
    } finally {
      setCancelling(false);
    }
  };

  const columns = [
    { header: L('returnNo', 'Return No.'), accessor: 'number', render: (r) => <span className="font-medium text-teal-600">{r.number}</span> },
    { header: L('date', 'Date'), accessor: 'dateText' },
    { header: L('supplier', 'Supplier'), accessor: 'supplier' },
    { header: L('source', 'Source'), accessor: 'sourceText' },
    { header: L('items', 'Items'), accessor: 'qtyText', align: 'right' },
    { header: L('total', 'Total'), accessor: 'totalText', align: 'right' },
    { header: L('reason', 'Reason'), accessor: 'reasonText' },
    { header: L('status', 'Status'), accessor: 'status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold text-gray-900">{L('purchaseReturns', 'Purchase returns')}</h2>
          <button onClick={load} title={L('refresh', 'Refresh')} className="text-gray-400 hover:text-teal-600 transition-colors">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
        <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
          <Plus className="w-4 h-4" />
          {L('newPurchaseReturn', 'New purchase return')}
        </button>
      </div>

      {drafts.length > 0 || draftError ? (
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-900">{L('draftReturns', 'Draft returns')}</h3>
            <button onClick={loadDrafts} className="text-gray-400 hover:text-teal-600 transition-colors" title={L('refresh', 'Refresh')}>
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
          {draftError ? (
            <div className="px-4 py-4 text-sm text-red-600">{draftError}</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {[L('source', 'Source'), L('supplier', 'Supplier'), L('items', 'Items'), L('date', 'Date'), L('reason', 'Reason')].map((h) => (
                    <th key={h} className="py-2 px-4 text-left font-medium text-gray-500 whitespace-nowrap">{h}</th>
                  ))}
                  <th className="py-2 px-4" />
                </tr>
              </thead>
              <tbody>
                {drafts.map((d) => (
                  <tr key={d.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/60">
                    <td className="py-3 px-4 font-medium text-teal-600 whitespace-nowrap">{draftSource(d).number || d.sourceNumber || '—'}</td>
                    <td className="py-3 px-4 text-gray-700">{draftSource(d).supplier || '—'}</td>
                    <td className="py-3 px-4 text-gray-700 tabular-nums">{fmtAmount(draftQty(d))}</td>
                    <td className="py-3 px-4 text-gray-700 whitespace-nowrap">{day(d.date) || '—'}</td>
                    <td className="py-3 px-4 text-gray-600">{d.reason || '—'}</td>
                    <td className="py-3 px-4 text-right whitespace-nowrap min-w-[190px]"><div className="flex items-center justify-end gap-3">
                      <button onClick={() => setEditDraft(d)} className="whitespace-nowrap text-xs font-medium text-gray-600 hover:text-gray-800">{L('edit', 'Edit')}</button>
                      <button onClick={() => postDraft(d)} className="whitespace-nowrap text-xs font-medium text-teal-600 hover:text-teal-700">{L('post', 'Post')}</button>
                      <button onClick={() => discardDraft(d)} className="whitespace-nowrap text-xs font-medium text-red-600 hover:text-red-700">{L('discard', 'Discard')}</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : null}

      {error ? (
        <div className="bg-white rounded-xl border border-gray-200 p-6 text-center text-sm text-red-600">{error}</div>
      ) : loading ? (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
          <span className="inline-block w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {columns.map((c) => (
                  <th key={c.header} className={`py-3 px-4 font-medium text-gray-500 whitespace-nowrap ${c.align === 'right' ? 'text-right' : 'text-left'}`}>{c.header}</th>
                ))}
                <th className="py-3 px-4" />
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr><td colSpan={columns.length + 1} className="py-10 text-center text-gray-400">{L('noPurchaseReturns', 'No purchase returns yet.')}</td></tr>
              ) : rows.map((r) => (
                <tr key={r.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/60">
                  {columns.map((c) => (
                    <td key={c.header} className={`py-3 px-4 whitespace-nowrap ${c.align === 'right' ? 'text-right tabular-nums' : 'text-gray-700'}`}>
                      {c.render ? c.render(r) : r[c.accessor]}
                    </td>
                  ))}
                  <td className="py-3 px-4 text-right">
                    {String(r.status).toUpperCase() === 'POSTED' && (
                      <button onClick={() => openCancel(r)} className="whitespace-nowrap text-xs font-medium text-red-600 hover:text-red-700">
                        {L('cancel', 'Cancel')}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={L('newPurchaseReturn', 'New purchase return')} footer={false} wide>
        <NewPurchaseReturnForm
          onSaved={(res) => {
            const number = res?.data?.number;
            setModal(false);
            setToast(number ? `${number} — ${L('saved', 'saved')}` : L('saved', 'saved'));
            load(); loadDrafts();
          }}
        />
      </Modal>

      <Modal open={!!editDraft} onClose={() => setEditDraft(null)} title={`${L('edit', 'Edit')} ${L('draft', 'draft')}`} footer={false} wide>
        {editDraft && (
          <NewPurchaseReturnForm
            key={editDraft.id}
            draftId={editDraft.id}
            initial={{ sourceId: editDraft.sourceId, items: editDraft.items, reason: editDraft.reason, date: editDraft.date }}
            onSaved={() => {
              setEditDraft(null);
              setToast(L('saved', 'saved'));
              loadDrafts();
            }}
          />
        )}
      </Modal>

      <Modal open={!!cancelRow} onClose={() => setCancelRow(null)} title={`${L('cancel', 'Cancel')} ${cancelRow ? cancelRow.number : ''}`} footer={false}>
        <div className="space-y-3">
          <p className="text-sm text-gray-600">
            {L('cancelPurchaseReturnHint', 'Cancelling puts the goods back in stock and puts the amount back on what we owe the supplier.')}
          </p>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('reason', 'Reason')}</label>
            <input type="text" value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} className="input-field" />
            {cancelError && <p className="mt-1 text-xs text-red-600">{cancelError}</p>}
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setCancelRow(null)} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">{L('back', 'Back')}</button>
            <button onClick={confirmCancel} disabled={cancelling} className="btn-primary px-4 py-2 text-sm disabled:opacity-60">
              {L('cancelReturn', 'Cancel the return')}
            </button>
          </div>
        </div>
      </Modal>

      <Toast message={toast} show={!!toast} onClose={() => setToast('')} />
    </div>
  );
}
