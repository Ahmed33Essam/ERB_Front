import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, Loader2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';
import { fmtAmount } from '../lib/money';

// A product exchange: the customer hands products back (taken back) and takes other products away
// (given). Both sides can have several lines, each at its own price. Money is per currency and is
// never added across USD and Kz; the difference, when there is one, is typed by the user and taken
// either in cash from a cashbox or on the customer's balance.
const today = () => new Date().toISOString().slice(0, 10);
const priceFor = (p) => Number(p?.prices?.cash ?? p?.price ?? 0);

const emptyLine = () => ({ productId: '', quantity: '1', unitPrice: '' });

export default function NewExchangeForm({ onSaved }) {
  const { t, lang } = useLanguage();
  const L = (key, en) => (t && typeof t[key] === 'string' && t[key] ? t[key] : en);

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [cashboxes, setCashboxes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [customerId, setCustomerId] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [date, setDate] = useState(today());
  const [reason, setReason] = useState('');
  const [postNow, setPostNow] = useState(true);
  const [taken, setTaken] = useState([emptyLine()]);
  const [given, setGiven] = useState([emptyLine()]);

  const [settleMode, setSettleMode] = useState('NONE');
  const [settleDirection, setSettleDirection] = useState('CUSTOMER_PAYS');
  const [settleAmount, setSettleAmount] = useState('');
  const [settleCurrency, setSettleCurrency] = useState('USD');
  const [settleBoxId, setSettleBoxId] = useState('');

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [c, p, w, b] = await Promise.all([
          api.get('/customers'), api.get('/products'), api.get('/warehouses'), api.get('/cashboxes'),
        ]);
        if (!alive) return;
        setCustomers(c.data || []);
        setProducts(p.data || []);
        setWarehouses((w.data || []).filter((x) => x.isActive !== false));
        setCashboxes(b.data || []);
      } catch (err) {
        if (alive) setLoadError(errorText(err, lang));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [lang]);

  const productById = useMemo(() => {
    const map = {};
    products.forEach((p) => { map[p.id] = p; });
    return map;
  }, [products]);

  // Cashboxes in the settlement's own currency: money never crosses currencies here.
  const boxesForCurrency = useMemo(
    () => cashboxes.filter((b) => b.currency === settleCurrency),
    [cashboxes, settleCurrency],
  );

  const setLine = (side, index, patch) => {
    const setter = side === 'taken' ? setTaken : setGiven;
    setter((prev) => prev.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  };

  const pickProduct = (side, index, productId) => {
    const p = productById[productId];
    setLine(side, index, { productId, unitPrice: p ? String(priceFor(p)) : '' });
  };

  const addLine = (side) => (side === 'taken' ? setTaken : setGiven)((p) => [...p, emptyLine()]);

  const removeLine = (side, index) => {
    const setter = side === 'taken' ? setTaken : setGiven;
    setter((prev) => (prev.length === 1 ? prev : prev.filter((_, i) => i !== index)));
  };

  // Each side is valued per currency: a USD line never joins a Kz line.
  const sideTotals = (lines) => {
    const out = { USD: 0, Kz: 0 };
    lines.forEach((l) => {
      const p = productById[l.productId];
      const qty = Number(l.quantity) || 0;
      const price = Number(l.unitPrice) || 0;
      if (!p || qty <= 0) return;
      out[p.currency === 'Kz' ? 'Kz' : 'USD'] += qty * price;
    });
    return out;
  };

  const takenTotals = useMemo(() => sideTotals(taken), [taken, productById]);
  const givenTotals = useMemo(() => sideTotals(given), [given, productById]);
  // What the customer owes us on each currency if the two sides do not match. It is a hint only:
  // the amount that actually changes hands is the one typed below.
  const diff = { USD: givenTotals.USD - takenTotals.USD, Kz: givenTotals.Kz - takenTotals.Kz };

  const cleanLines = (lines) => lines
    .filter((l) => l.productId)
    .map((l) => ({
      productId: l.productId,
      quantity: Number(l.quantity) || 0,
      unitPrice: l.unitPrice === '' ? undefined : Number(l.unitPrice),
    }));

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const errs = {};
    const takenLines = cleanLines(taken);
    const givenLines = cleanLines(given);
    if (!takenLines.length) errs.taken = L('exchangeNeedsTaken', 'Add at least one product the customer hands back.');
    if (!givenLines.length) errs.given = L('exchangeNeedsGiven', 'Add at least one product the customer takes.');
    if ([...takenLines, ...givenLines].some((l) => !(l.quantity > 0))) {
      errs.lines = L('exchangeQtyPositive', 'Every line needs a quantity greater than zero.');
    }
    if (settleMode !== 'NONE') {
      if (!(Number(settleAmount) > 0)) errs.settle = L('settleAmountRequired', 'Enter the amount of the difference.');
      if (settleMode === 'CASH' && !settleBoxId) errs.settle = L('chooseSettleCashbox', 'Choose the cashbox the difference moves through.');
      if (settleMode === 'CUSTOMER_BALANCE' && !customerId) errs.settle = L('settleNeedsCustomer', 'A balance difference needs a customer on the exchange.');
    }
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    const body = {
      customerId: customerId || undefined,
      warehouseId: warehouseId || undefined,
      givenLines,
      takenLines,
      reason: reason.trim(),
      date,
      status: postNow ? 'COMPLETED' : 'PENDING',
    };
    if (settleMode !== 'NONE') {
      body.settlement = {
        mode: settleMode,
        direction: settleDirection,
        amount: Number(settleAmount),
        currency: settleCurrency,
        ...(settleMode === 'CASH' ? { cashboxId: settleBoxId } : {}),
      };
    }

    setSaving(true);
    try {
      const res = await api.post('/exchanges', body);
      if (onSaved) onSaved(res);
    } catch (err) {
      setFormError(errorText(err, lang));
    } finally {
      setSaving(false);
    }
  };

  const lineRows = (side, lines, error) => (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-sm font-medium text-gray-700">
          {side === 'taken' ? L('productsTakenBack', 'Products the customer hands back') : L('productsGiven', 'Products the customer takes')}
        </label>
        <button type="button" onClick={() => addLine(side)} className="flex items-center gap-1 text-xs text-teal-700 hover:text-teal-800">
          <Plus size={13} /> {L('addLine', 'Add line')}
        </button>
      </div>
      {error && <p className="mb-1 text-xs text-red-600">{error}</p>}
      <div className="space-y-2">
        {lines.map((line, i) => {
          const p = productById[line.productId];
          const qty = Number(line.quantity) || 0;
          const price = Number(line.unitPrice) || 0;
          return (
            <div key={i} className="flex items-end gap-2">
              <div className="flex-1">
                <select value={line.productId} onChange={(e) => pickProduct(side, i, e.target.value)} className="input-field">
                  <option value="">{L('chooseProduct', 'Choose a product')}</option>
                  {products.map((prod) => (
                    <option key={prod.id} value={prod.id}>{prod.name} ({prod.sku}) · {fmtAmount(prod.stock)} {L('inStock', 'in stock')}</option>
                  ))}
                </select>
              </div>
              <div className="w-20">
                <input type="number" min="0" step="0.001" value={line.quantity} onChange={(e) => setLine(side, i, { quantity: e.target.value })} className="input-field" placeholder={L('qty', 'Qty')} />
              </div>
              <div className="w-28">
                <input type="number" min="0" step="0.01" value={line.unitPrice} onChange={(e) => setLine(side, i, { unitPrice: e.target.value })} className="input-field" placeholder={L('price', 'Price')} />
              </div>
              <div className="w-28 pb-2 text-right text-sm text-gray-700 tabular-nums">
                {p ? `${fmtAmount(qty * price)} ${p.currency}` : '—'}
              </div>
              <button type="button" onClick={() => removeLine(side, i)} className="p-2 text-gray-400 hover:text-red-600">
                <Trash2 size={15} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );

  if (loading) {
    return <div className="p-8 flex items-center justify-center gap-2 text-sm text-gray-500"><Loader2 size={16} className="animate-spin" /> {L('loading', 'Loading…')}</div>;
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {loadError && <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{loadError}</div>}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('customer', 'Customer')}</label>
          <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="input-field">
            <option value="">{L('walkIn', 'Walk-in customer')}</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>{c.name}{c.code ? ` (${c.code})` : ''}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('warehouse', 'Warehouse')}</label>
          <select value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} className="input-field">
            <option value="">{L('mainWarehouse', 'Main warehouse')}</option>
            {warehouses.map((w) => (
              <option key={w.id} value={w.id}>{w.name}{w.isDefault ? ` (${L('mainWarehouseShort', 'main')})` : ''}</option>
            ))}
          </select>
        </div>
      </div>

      {lineRows('taken', taken, fieldErrors.taken)}
      {lineRows('given', given, fieldErrors.given || fieldErrors.lines)}

      <div className="rounded-lg bg-gray-50 border border-gray-200 px-3 py-2 text-sm text-gray-700 space-y-0.5">
        <div className="flex justify-between"><span>{L('takenValue', 'Handed back')}</span><span className="tabular-nums">USD {fmtAmount(takenTotals.USD)} <span className="text-gray-400 mx-1">·</span> Kz {fmtAmount(takenTotals.Kz)}</span></div>
        <div className="flex justify-between"><span>{L('givenValue', 'Taken away')}</span><span className="tabular-nums">USD {fmtAmount(givenTotals.USD)} <span className="text-gray-400 mx-1">·</span> Kz {fmtAmount(givenTotals.Kz)}</span></div>
        <div className="flex justify-between font-medium"><span>{L('difference', 'Difference (customer pays)')}</span><span className="tabular-nums">USD {fmtAmount(diff.USD)} <span className="text-gray-400 mx-1">·</span> Kz {fmtAmount(diff.Kz)}</span></div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('differenceHandling', 'Difference handling')}</label>
          <select value={settleMode} onChange={(e) => { setSettleMode(e.target.value); setSettleBoxId(''); }} className="input-field">
            <option value="NONE">{L('noDifference', 'Nothing to settle')}</option>
            <option value="CASH">{L('cashDifference', 'Cash from / to a cashbox')}</option>
            <option value="CUSTOMER_BALANCE">{L('balanceDifference', 'On the customer balance')}</option>
          </select>
        </div>
        {settleMode !== 'NONE' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('direction', 'Direction')}</label>
            <select value={settleDirection} onChange={(e) => setSettleDirection(e.target.value)} className="input-field">
              <option value="CUSTOMER_PAYS">{L('customerPays', 'Customer pays us')}</option>
              <option value="WE_PAY">{L('wePay', 'We pay the customer')}</option>
            </select>
          </div>
        )}
      </div>

      {settleMode !== 'NONE' && (
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('amount', 'Amount')}</label>
            <input type="number" min="0" step="0.01" value={settleAmount} onChange={(e) => setSettleAmount(e.target.value)} className={`input-field ${fieldErrors.settle ? 'border-red-400' : ''}`} placeholder="0" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('currency', 'Currency')}</label>
            <select value={settleCurrency} onChange={(e) => { setSettleCurrency(e.target.value); setSettleBoxId(''); }} className="input-field">
              <option value="USD">USD</option>
              <option value="Kz">Kz</option>
            </select>
          </div>
          {settleMode === 'CASH' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('cashbox', 'Cashbox')}</label>
              <select value={settleBoxId} onChange={(e) => setSettleBoxId(e.target.value)} className={`input-field ${fieldErrors.settle ? 'border-red-400' : ''}`}>
                <option value="">{L('chooseCashboxShort', 'Choose a cashbox')}</option>
                {boxesForCurrency.map((b) => (
                  <option key={b.id} value={b.id}>{b.name} ({b.currency})</option>
                ))}
              </select>
            </div>
          )}
          {fieldErrors.settle && <p className="col-span-3 text-xs text-red-600">{fieldErrors.settle}</p>}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('date', 'Date')}</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-field" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">{L('reason', 'Reason')}</label>
          <input type="text" value={reason} onChange={(e) => setReason(e.target.value)} className="input-field" placeholder={L('reason', 'Reason')} />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-gray-700">
        <input type="checkbox" checked={postNow} onChange={(e) => setPostNow(e.target.checked)} className="rounded border-gray-300 text-teal-600" />
        {L('postNow', 'Move the stock now (otherwise the exchange stays pending)')}
      </label>

      {formError && <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">{formError}</div>}

      <div className="flex justify-end gap-2 pt-1">
        <button type="submit" disabled={saving} className="btn-primary px-4 py-2 text-sm flex items-center gap-1.5 disabled:opacity-60">
          {saving && <Loader2 size={14} className="animate-spin" />} {L('saveExchange', 'Save exchange')}
        </button>
      </div>
    </form>
  );
}
