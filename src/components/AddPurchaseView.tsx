import React, {useMemo, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {CheckCircle2, Minus, Plus, Search, ShoppingBag, Trash2} from 'lucide-react';
import {ITEM_CATEGORIES, formatRupees, type CatalogItem} from '../types/shop';

export interface PurchaseDraftLine {
  itemId: string;
  quantity: number;
  unitCost: number;
}

interface AddPurchaseViewProps {
  items: CatalogItem[];
  draftLines: PurchaseDraftLine[];
  onChangeDraftLines: (next: PurchaseDraftLine[]) => void;
  onSaveBill: (params: {
    supplier: string;
    note: string;
    purchasedAt: string;
    lines: PurchaseDraftLine[];
  }) => Promise<void>;
  onGoToReport: () => void;
}

function todayDateInput(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

export const AddPurchaseView: React.FC<AddPurchaseViewProps> = ({
  items,
  draftLines,
  onChangeDraftLines,
  onSaveBill,
  onGoToReport,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const [purchaseDate, setPurchaseDate] = useState(todayDateInput);
  const [supplier, setSupplier] = useState('');
  const [note, setNote] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const itemMap = useMemo(() => {
    const map = new Map<string, CatalogItem>();
    for (const i of items) map.set(i.id, i);
    return map;
  }, [items]);

  const draftQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const d of draftLines) map.set(d.itemId, d.quantity);
    return map;
  }, [draftLines]);

  const filteredCatalog = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return items.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [items, searchTerm, categoryFilter]);

  const resolvedLines = useMemo(() => {
    return draftLines
      .map((line) => {
        const item = itemMap.get(line.itemId);
        if (!item) return null;
        return {
          item,
          quantity: line.quantity,
          unitCost: line.unitCost,
          lineTotal: line.quantity * line.unitCost,
        };
      })
      .filter((row): row is NonNullable<typeof row> => row !== null);
  }, [draftLines, itemMap]);

  const billTotal = useMemo(
    () => resolvedLines.reduce((sum, l) => sum + l.lineTotal, 0),
    [resolvedLines],
  );

  const addItemToBill = (item: CatalogItem, qtyToAdd = 1) => {
    setSuccessMsg(null);
    setErrorMsg(null);
    const existing = draftLines.find((d) => d.itemId === item.id);
    if (existing) {
      onChangeDraftLines(
        draftLines.map((d) =>
          d.itemId === item.id ? {...d, quantity: d.quantity + qtyToAdd} : d,
        ),
      );
    } else {
      onChangeDraftLines([
        ...draftLines,
        {itemId: item.id, quantity: qtyToAdd, unitCost: item.lastCostPrice},
      ]);
    }
  };

  const updateLine = (itemId: string, patch: Partial<PurchaseDraftLine>) => {
    onChangeDraftLines(
      draftLines
        .map((d) => (d.itemId === itemId ? {...d, ...patch} : d))
        .filter((d) => d.quantity > 0),
    );
  };

  const removeLine = (itemId: string) => {
    onChangeDraftLines(draftLines.filter((d) => d.itemId !== itemId));
  };

  const handleSavePurchaseBill = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (resolvedLines.length === 0) {
      setErrorMsg('Select at least one item to save this purchase bill.');
      return;
    }

    setSubmitting(true);
    try {
      const isoDate = purchaseDate
        ? new Date(`${purchaseDate}T12:00:00`).toISOString()
        : new Date().toISOString();

      await onSaveBill({
        supplier,
        note,
        purchasedAt: isoDate,
        lines: resolvedLines.map((l) => ({
          itemId: l.item.id,
          quantity: l.quantity,
          unitCost: l.unitCost,
        })),
      });

      setSuccessMsg(
        `Saved purchase bill with ${resolvedLines.length} items (${formatRupees(billTotal)}).`,
      );
      setSupplier('');
      setNote('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save purchase bill.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-bold tracking-tight text-slate-50 sm:text-xl">
          Add Purchase Bill
        </h1>
        <p className="text-xs text-slate-400">
          Tap items from your quick list to add multiple products into one purchase bill.
        </p>
      </div>

      {successMsg && (
        <motion.div
          initial={{opacity: 0, y: -6}}
          animate={{opacity: 1, y: 0}}
          role="status"
          className="glass-panel flex flex-wrap items-center justify-between gap-2 rounded-xl border-amber-400/35 px-3.5 py-2.5 text-xs text-amber-200"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span>{successMsg}</span>
          </div>
          <button
            type="button"
            onClick={onGoToReport}
            className="font-semibold text-amber-300 underline underline-offset-2 hover:text-amber-200 cursor-pointer"
          >
            View in Report
          </button>
        </motion.div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200 backdrop-blur-md"
        >
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        {/* Left: Clean Quick List (no delete icon) */}
        <div className="space-y-3 lg:col-span-7">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter quick list (juices, cigarettes, pan masala...)"
              className="h-9 w-full rounded-xl border border-white/12 bg-white/[0.04] pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 backdrop-blur-md focus:border-amber-400/60 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {['All', ...ITEM_CATEGORIES].map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`h-7 rounded-lg px-2.5 text-[11px] font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'gloss-btn-gold font-semibold'
                      : 'gloss-btn-glass text-slate-300 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {filteredCatalog.length === 0 ? (
            <div className="glass-panel rounded-2xl p-6 text-center text-xs text-slate-400">
              No items found. Add items from the <strong className="text-slate-200">Items</strong>{' '}
              screen.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {filteredCatalog.map((item) => {
                const qtyInBill = draftQtyMap.get(item.id) ?? 0;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    whileTap={{scale: 0.98}}
                    onClick={() => addItemToBill(item, 1)}
                    className={`glass-panel flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                      qtyInBill > 0
                        ? 'border-amber-400/50 bg-amber-400/[0.08]'
                        : 'hover:bg-white/[0.07]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-100">{item.name}</p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-400">
                        {item.category} · {item.unit}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono-num text-xs font-semibold text-slate-100">
                        {formatRupees(item.lastCostPrice)}
                      </p>
                      <p className="text-[11px] font-medium text-amber-300">
                        {qtyInBill > 0 ? `${qtyInBill} added` : '+ Add'}
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Current Multi-Item Purchase Bill */}
        <form
          onSubmit={handleSavePurchaseBill}
          className="glass-panel rounded-2xl p-4 lg:sticky lg:top-16 lg:col-span-5"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              <h2 className="text-sm font-bold text-slate-100">
                Purchase Bill ({resolvedLines.length})
              </h2>
            </div>
            {resolvedLines.length > 0 && (
              <button
                type="button"
                onClick={() => onChangeDraftLines([])}
                className="text-[11px] font-medium text-slate-400 hover:text-rose-300 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="bill-date" className="block text-[11px] font-medium text-slate-400">
                Date
              </label>
              <input
                id="bill-date"
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="mt-1 h-8 w-full rounded-lg border border-white/12 bg-white/[0.04] px-2.5 text-xs font-mono-num text-slate-100 focus:border-amber-400/60 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="bill-supplier"
                className="block text-[11px] font-medium text-slate-400"
              >
                Supplier (optional)
              </label>
              <input
                id="bill-supplier"
                type="text"
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                placeholder="e.g. Metro"
                className="mt-1 h-8 w-full rounded-lg border border-white/12 bg-white/[0.04] px-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-2.5">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Bill note (optional)"
              aria-label="Bill note"
              className="h-8 w-full rounded-lg border border-white/12 bg-white/[0.04] px-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none"
            />
          </div>

          <div className="mt-3 border-t border-b border-white/10 py-2.5">
            {resolvedLines.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                Tap items on the left to add them to this purchase bill.
              </p>
            ) : (
              <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                <AnimatePresence initial={false}>
                  {resolvedLines.map(({item, quantity, unitCost, lineTotal}) => (
                    <motion.div
                      key={item.id}
                      initial={{opacity: 0, y: 6}}
                      animate={{opacity: 1, y: 0}}
                      exit={{opacity: 0, x: 12}}
                      transition={{duration: 0.15}}
                      className="space-y-1.5 border-b border-white/[0.06] pb-2.5 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-slate-100">
                          {item.name}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono-num text-xs font-bold text-amber-300">
                            {formatRupees(lineTotal)}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeLine(item.id)}
                            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-rose-500/15 hover:text-rose-300 cursor-pointer"
                            aria-label={`Remove ${item.name} from bill`}
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => updateLine(item.id, {quantity: quantity - 1})}
                            className="gloss-btn-glass inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-200 cursor-pointer"
                            aria-label={`Decrease ${item.name}`}
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <input
                            type="number"
                            min={1}
                            value={quantity}
                            onChange={(e) =>
                              updateLine(item.id, {
                                quantity: Math.max(1, Math.floor(Number(e.target.value) || 1)),
                              })
                            }
                            aria-label={`Quantity for ${item.name}`}
                            className="h-7 w-12 rounded-md border border-white/12 bg-white/[0.04] text-center font-mono-num text-xs text-slate-100 focus:border-amber-400/60 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => updateLine(item.id, {quantity: quantity + 1})}
                            className="gloss-btn-glass inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-200 cursor-pointer"
                            aria-label={`Increase ${item.name}`}
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                          <span className="ml-1 text-[11px] text-slate-400">{item.unit}</span>
                        </div>

                        <div className="flex items-center gap-1">
                          <span className="text-[11px] text-slate-400">Rate ₹</span>
                          <input
                            type="number"
                            min={0}
                            step="0.01"
                            value={unitCost}
                            onChange={(e) =>
                              updateLine(item.id, {
                                unitCost: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            aria-label={`Rate in Rupees for ${item.name}`}
                            className="h-7 w-16 rounded-md border border-white/12 bg-white/[0.04] px-1.5 text-right font-mono-num text-xs text-slate-100 focus:border-amber-400/60 focus:outline-none"
                          />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-slate-400">Bill Total</span>
            <span className="font-mono-num text-base font-bold text-amber-300">
              {formatRupees(billTotal)}
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting || resolvedLines.length === 0}
            className="gloss-btn-gold mt-3 flex h-9 w-full items-center justify-center rounded-xl px-4 text-xs font-semibold transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
          >
            {submitting ? 'Saving...' : `Save Purchase Bill · ${formatRupees(billTotal)}`}
          </button>
        </form>
      </div>
    </div>
  );
};
