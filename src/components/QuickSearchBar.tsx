import React, {useEffect, useMemo, useRef, useState} from 'react';
import {ArrowRight, BarChart3, Boxes, Plus, Search, X} from 'lucide-react';
import {formatRupees, type CatalogItem, type PurchaseBill, type ScreenId} from '../types/shop';

interface QuickSearchBarProps {
  items: CatalogItem[];
  bills: PurchaseBill[];
  onNavigate: (screen: ScreenId) => void;
  onAddItemToDraft: (item: CatalogItem) => void;
  onSelectBill: (bill: PurchaseBill) => void;
}

interface NavAction {
  id: string;
  label: string;
  hint: string;
  keywords: string;
  icon: React.ReactNode;
  run: () => void;
}

export const QuickSearchBar: React.FC<QuickSearchBarProps> = ({
  items,
  bills,
  onNavigate,
  onAddItemToDraft,
  onSelectBill,
}) => {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      } else if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      } else if (e.key === 'Escape') {
        setOpen(false);
        inputRef.current?.blur();
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const navActions: NavAction[] = useMemo(
    () => [
      {
        id: 'nav-purchase',
        label: 'Add Purchase Bill',
        hint: 'Add multiple items into one bill',
        keywords: 'add purchase bill new buy',
        icon: <Plus className="h-3.5 w-3.5 text-amber-300" />,
        run: () => onNavigate('purchase'),
      },
      {
        id: 'nav-items',
        label: 'Items',
        hint: 'Add new item name or delete items',
        keywords: 'items add delete remove catalog list name',
        icon: <Boxes className="h-3.5 w-3.5 text-amber-300" />,
        run: () => onNavigate('items'),
      },
      {
        id: 'nav-report',
        label: 'Purchase Report',
        hint: 'Daily purchases, date filter & bill items',
        keywords: 'report purchases date spent rupees csv bills hm',
        icon: <BarChart3 className="h-3.5 w-3.5 text-amber-300" />,
        run: () => onNavigate('report'),
      },
    ],
    [onNavigate],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedNav = q
      ? navActions.filter(
          (a) => a.label.toLowerCase().includes(q) || a.keywords.toLowerCase().includes(q),
        )
      : navActions;

    const matchedItems = q
      ? items
          .filter(
            (i) => i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q),
          )
          .slice(0, 5)
      : [];

    const matchedBills = q
      ? bills
          .filter(
            (b) =>
              b.billNumber.toLowerCase().includes(q) ||
              b.supplier.toLowerCase().includes(q) ||
              b.items.some((li) => li.itemName.toLowerCase().includes(q)),
          )
          .slice(0, 4)
      : [];

    return {matchedNav, matchedItems, matchedBills};
  }, [query, navActions, items, bills]);

  const closeAndClear = () => {
    setOpen(false);
    setQuery('');
  };

  return (
    <div ref={containerRef} className="relative flex-1 max-w-xl">
      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder="Quick search: screen, item, or HM bill # ( / )"
          aria-label="Quick navigation and search"
          className="h-9 w-full rounded-xl border border-white/12 bg-white/[0.04] pl-9 pr-14 text-xs text-slate-100 placeholder:text-slate-500 backdrop-blur-md focus:border-amber-400/60 focus:outline-none"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            className="absolute right-1.5 inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          <kbd className="pointer-events-none absolute right-2.5 hidden rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono-num text-[10px] text-slate-400 sm:inline-block">
            Ctrl+K
          </kbd>
        )}
      </div>

      {open && (
        <div className="glass-panel absolute left-0 right-0 top-full z-40 mt-1.5 max-h-[65vh] overflow-y-auto rounded-xl p-1.5 shadow-2xl">
          {results.matchedNav.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[10px] font-medium text-slate-400">
                Navigation
              </div>
              {results.matchedNav.map((action) => (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => {
                    action.run();
                    closeAndClear();
                  }}
                  className="flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-white/10 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {action.icon}
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-slate-100">{action.label}</p>
                      <p className="truncate text-[11px] text-slate-400">{action.hint}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-3 w-3 shrink-0 text-slate-500" />
                </button>
              ))}
            </div>
          )}

          {results.matchedItems.length > 0 && (
            <div className="mt-1 border-t border-white/10 pt-1">
              <div className="px-2.5 py-1 text-[10px] font-medium text-slate-400">
                Add Item to Purchase Bill
              </div>
              {results.matchedItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onAddItemToDraft(item);
                    closeAndClear();
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-white/10 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-slate-100">{item.name}</p>
                    <p className="text-[11px] text-slate-400 font-mono-num">
                      {item.category} · {formatRupees(item.lastCostPrice)}/{item.unit}
                    </p>
                  </div>
                  <span className="gloss-btn-gold rounded-md px-2 py-1 text-[10px] font-semibold shrink-0">
                    + Add
                  </span>
                </button>
              ))}
            </div>
          )}

          {results.matchedBills.length > 0 && (
            <div className="mt-1 border-t border-white/10 pt-1">
              <div className="px-2.5 py-1 text-[10px] font-medium text-slate-400">
                Purchase Bills
              </div>
              {results.matchedBills.map((bill) => (
                <button
                  key={bill.id}
                  type="button"
                  onClick={() => {
                    onSelectBill(bill);
                    closeAndClear();
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-white/10 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-slate-100">
                      <span className="font-mono-num text-amber-300">{bill.billNumber}</span> ·{' '}
                      {bill.supplier}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {new Date(bill.purchasedAt).toLocaleDateString('en-IN')} · {bill.items.length}{' '}
                      items
                    </p>
                  </div>
                  <span className="font-mono-num text-xs font-semibold text-amber-300 shrink-0">
                    {formatRupees(bill.totalAmount)}
                  </span>
                </button>
              ))}
            </div>
          )}

          {query.trim() &&
            results.matchedNav.length === 0 &&
            results.matchedItems.length === 0 &&
            results.matchedBills.length === 0 && (
              <div className="px-3 py-4 text-center text-xs text-slate-400">
                No matches for &ldquo;{query}&rdquo;.
              </div>
            )}
        </div>
      )}
    </div>
  );
};
