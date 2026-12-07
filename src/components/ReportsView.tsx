import React, {useMemo, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {Calendar, ChevronRight, Download, FileText, Plus, Trash2, X} from 'lucide-react';
import {formatRupees, type PurchaseBill} from '../types/shop';

interface ReportsViewProps {
  bills: PurchaseBill[];
  selectedBill: PurchaseBill | null;
  onSelectBill: (bill: PurchaseBill | null) => void;
  onGoToAddPurchase: () => void;
  onDeleteBill: (billId: string) => Promise<void>;
}

type DatePreset = 'today' | '7d' | '30d' | 'all' | 'custom';

function toLocalDateStr(date: Date): string {
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

function getStartOfDaysAgo(daysAgo: number): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return d.getTime();
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  bills,
  selectedBill,
  onSelectBill,
  onGoToAddPurchase,
  onDeleteBill,
}) => {
  const [preset, setPreset] = useState<DatePreset>('30d');
  const [fromDate, setFromDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return toLocalDateStr(d);
  });
  const [toDate, setToDate] = useState(() => toLocalDateStr(new Date()));

  const filteredBills = useMemo(() => {
    return bills.filter((bill) => {
      const ts = new Date(bill.purchasedAt).getTime();
      if (preset === 'today') return ts >= getStartOfDaysAgo(0);
      if (preset === '7d') return ts >= getStartOfDaysAgo(6);
      if (preset === '30d') return ts >= getStartOfDaysAgo(29);
      if (preset === 'custom') {
        const startTs = fromDate ? new Date(`${fromDate}T00:00:00`).getTime() : 0;
        const endTs = toDate ? new Date(`${toDate}T23:59:59.999`).getTime() : Infinity;
        return ts >= startTs && ts <= endTs;
      }
      return true;
    });
  }, [bills, preset, fromDate, toDate]);

  // Group bills by each day
  const dayGroups = useMemo(() => {
    const groups = new Map<
      string,
      {dateKey: string; displayDate: string; dayTotal: number; bills: PurchaseBill[]}
    >();

    for (const bill of filteredBills) {
      const d = new Date(bill.purchasedAt);
      const dateKey = toLocalDateStr(d);
      const existing = groups.get(dateKey);
      if (existing) {
        existing.dayTotal += bill.totalAmount;
        existing.bills.push(bill);
      } else {
        groups.set(dateKey, {
          dateKey,
          displayDate: d.toLocaleDateString('en-IN', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          }),
          dayTotal: bill.totalAmount,
          bills: [bill],
        });
      }
    }

    return Array.from(groups.values()).sort((a, b) =>
      b.dateKey.localeCompare(a.dateKey),
    );
  }, [filteredBills]);

  const summary = useMemo(() => {
    const totalSpent = filteredBills.reduce((s, b) => s + b.totalAmount, 0);
    const totalItemsCount = filteredBills.reduce(
      (s, b) => s + b.items.reduce((ls, li) => ls + li.quantity, 0),
      0,
    );
    return {
      totalSpent,
      billCount: filteredBills.length,
      dayCount: dayGroups.length,
      totalItemsCount,
    };
  }, [filteredBills, dayGroups]);

  const exportCSV = () => {
    const rows = ['Date,BillNumber,Supplier,ItemName,Category,Qty,Unit,Rate_INR,LineTotal_INR,BillTotal_INR'];
    for (const bill of filteredBills) {
      const dateStr = toLocalDateStr(new Date(bill.purchasedAt));
      for (const line of bill.items) {
        rows.push(
          [
            dateStr,
            bill.billNumber,
            `"${bill.supplier.replace(/"/g, '""')}"`,
            `"${line.itemName.replace(/"/g, '""')}"`,
            `"${line.category}"`,
            line.quantity,
            line.unit,
            line.unitCost.toFixed(2),
            line.lineTotal.toFixed(2),
            bill.totalAmount.toFixed(2),
          ].join(','),
        );
      }
    }

    const blob = new Blob([rows.join('\n')], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hm-pan-mahal-purchases-${preset}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-slate-50 sm:text-xl">
            Purchase Report
          </h1>
          <p className="text-xs text-slate-400">
            Filter by date to view each day&apos;s purchases. Tap any bill to see its items.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportCSV}
            className="gloss-btn-glass inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-slate-200 whitespace-nowrap cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={onGoToAddPurchase}
            className="gloss-btn-gold inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Purchase</span>
          </button>
        </div>
      </div>

      {/* Date Criteria Bar */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-xl p-2.5">
        <div className="flex flex-wrap items-center gap-1">
          {(
            [
              ['today', 'Today'],
              ['7d', '7 Days'],
              ['30d', '30 Days'],
              ['all', 'All'],
              ['custom', 'Custom Date'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setPreset(val)}
              className={`h-7 rounded-lg px-2.5 text-[11px] font-medium transition-all whitespace-nowrap cursor-pointer ${
                preset === val
                  ? 'gloss-btn-gold font-semibold'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Calendar className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
          <input
            type="date"
            value={fromDate}
            aria-label="From date"
            onChange={(e) => {
              setFromDate(e.target.value);
              setPreset('custom');
            }}
            className="h-7 rounded-lg border border-white/12 bg-white/[0.04] px-2 font-mono-num text-[11px] text-slate-100 focus:border-amber-400/60 focus:outline-none"
          />
          <span className="text-[11px] text-slate-400">to</span>
          <input
            type="date"
            value={toDate}
            aria-label="To date"
            onChange={(e) => {
              setToDate(e.target.value);
              setPreset('custom');
            }}
            className="h-7 rounded-lg border border-white/12 bg-white/[0.04] px-2 font-mono-num text-[11px] text-slate-100 focus:border-amber-400/60 focus:outline-none"
          />
        </div>
      </div>

      {/* Compact Summary KPIs */}
      <div className="grid grid-cols-3 gap-3">
        <div className="glass-panel rounded-xl px-4 py-3">
          <p className="text-[11px] text-slate-400">Total Purchased</p>
          <p className="mt-1 font-mono-num text-lg font-bold text-amber-300">
            {formatRupees(summary.totalSpent)}
          </p>
        </div>
        <div className="glass-panel rounded-xl px-4 py-3">
          <p className="text-[11px] text-slate-400">Bills / Days</p>
          <p className="mt-1 font-mono-num text-lg font-bold text-slate-50">
            {summary.billCount} <span className="text-xs font-normal text-slate-400">bills</span>
          </p>
        </div>
        <div className="glass-panel rounded-xl px-4 py-3">
          <p className="text-[11px] text-slate-400">Total Units</p>
          <p className="mt-1 font-mono-num text-lg font-bold text-slate-50">
            {summary.totalItemsCount.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Each Day Purchases */}
      {dayGroups.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center">
          <p className="text-sm font-medium text-slate-200">No purchase bills in this date range</p>
          <p className="mt-1 text-xs text-slate-400">
            Adjust the date filter or add a new purchase bill.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {dayGroups.map((group) => (
            <div key={group.dateKey} className="glass-panel overflow-hidden rounded-2xl">
              <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-100">{group.displayDate}</span>
                  <span className="text-[11px] text-slate-400">
                    · {group.bills.length} {group.bills.length === 1 ? 'bill' : 'bills'}
                  </span>
                </div>
                <span className="font-mono-num text-xs font-bold text-amber-300">
                  Day Total: {formatRupees(group.dayTotal)}
                </span>
              </div>

              <div className="divide-y divide-white/[0.06]">
                {group.bills.map((bill) => {
                  const totalQty = bill.items.reduce((s, i) => s + i.quantity, 0);
                  const previewNames = bill.items
                    .slice(0, 2)
                    .map((i) => i.itemName)
                    .join(', ');
                  const extraCount = bill.items.length - 2;

                  return (
                    <button
                      key={bill.id}
                      type="button"
                      onClick={() => onSelectBill(bill)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.05] cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <FileText
                            className="h-3.5 w-3.5 shrink-0 text-amber-300"
                            aria-hidden="true"
                          />
                          <span className="font-mono-num text-xs font-semibold text-slate-100">
                            {bill.billNumber}
                          </span>
                          <span className="truncate text-xs font-medium text-slate-200">
                            {bill.supplier}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-slate-400">
                          {bill.items.length} items ({totalQty} units) · {previewNames}
                          {extraCount > 0 ? ` +${extraCount} more` : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono-num text-xs font-bold text-amber-300">
                          {formatRupees(bill.totalAmount)}
                        </span>
                        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bill Detail Modal (List of Items in that Purchase) */}
      <AnimatePresence>
        {selectedBill && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.15}}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="bill-detail-title"
          >
            <motion.div
              initial={{opacity: 0, scale: 0.96, y: 10}}
              animate={{opacity: 1, scale: 1, y: 0}}
              exit={{opacity: 0, scale: 0.96, y: 10}}
              transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
              className="glass-panel max-h-[85vh] w-full max-w-md overflow-hidden rounded-2xl shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3 border-b border-white/10 px-5 py-3.5">
                <div>
                  <h3 id="bill-detail-title" className="text-sm font-bold text-slate-50">
                    <span className="font-mono-num text-amber-300">{selectedBill.billNumber}</span> ·{' '}
                    {selectedBill.supplier}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {new Date(selectedBill.purchasedAt).toLocaleDateString('en-IN', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                    {selectedBill.note ? ` · ${selectedBill.note}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectBill(null)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                  aria-label="Close bill details"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-[55vh] overflow-y-auto px-5 py-3">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-[11px] text-slate-400">
                      <th className="pb-2 font-medium">Item</th>
                      <th className="pb-2 text-right font-medium">Qty</th>
                      <th className="pb-2 text-right font-medium">Rate</th>
                      <th className="pb-2 text-right font-medium">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {selectedBill.items.map((line) => (
                      <tr key={`${line.itemId}-${line.itemName}`}>
                        <td className="py-2.5 pr-2">
                          <div className="font-medium text-slate-100">{line.itemName}</div>
                          <div className="text-[11px] text-slate-400">{line.category}</div>
                        </td>
                        <td className="py-2.5 text-right font-mono-num text-slate-200">
                          {line.quantity} {line.unit}
                        </td>
                        <td className="py-2.5 text-right font-mono-num text-slate-300">
                          {formatRupees(line.unitCost)}
                        </td>
                        <td className="py-2.5 text-right font-mono-num font-semibold text-amber-300">
                          {formatRupees(line.lineTotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 bg-white/[0.03] px-5 py-3.5">
                <button
                  type="button"
                  onClick={async () => {
                    const id = selectedBill.id;
                    onSelectBill(null);
                    await onDeleteBill(id);
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-rose-500/30 px-2.5 text-[11px] font-medium text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete Bill</span>
                </button>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-[11px] text-slate-400 mr-2">Total</span>
                    <span className="font-mono-num text-sm font-bold text-amber-300">
                      {formatRupees(selectedBill.totalAmount)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectBill(null)}
                    className="gloss-btn-glass h-8 rounded-lg px-3.5 text-xs font-medium text-slate-100 cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
