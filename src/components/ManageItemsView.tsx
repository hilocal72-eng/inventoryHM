import React, {useMemo, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {CheckCircle2, Plus, Search, Trash2} from 'lucide-react';
import {
  ITEM_CATEGORIES,
  ITEM_UNITS,
  formatRupees,
  type CatalogItem,
  type ItemCategory,
  type ItemUnit,
} from '../types/shop';

interface ManageItemsViewProps {
  items: CatalogItem[];
  onAddCatalogItem: (params: {
    name: string;
    category: ItemCategory;
    unit: ItemUnit;
    lastCostPrice: number;
  }) => Promise<CatalogItem>;
  onDeleteCatalogItem: (itemId: string) => Promise<void>;
}

export const ManageItemsView: React.FC<ManageItemsViewProps> = ({
  items,
  onAddCatalogItem,
  onDeleteCatalogItem,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ItemCategory>('Juices & Drinks');
  const [unit, setUnit] = useState<ItemUnit>('pack');
  const [rate, setRate] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const [itemToDelete, setItemToDelete] = useState<CatalogItem | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return items.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [items, searchTerm, categoryFilter]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    setSuccessMsg(null);
    try {
      const created = await onAddCatalogItem({
        name,
        category,
        unit,
        lastCostPrice: Math.max(0, Number(rate) || 0),
      });
      setSuccessMsg(`Added "${created.name}" to quick-pick list.`);
      setName('');
      setRate('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-bold tracking-tight text-slate-50 sm:text-xl">
          Manage Items
        </h1>
        <p className="text-xs text-slate-400">
          Add new item names or remove items you no longer purchase.
        </p>
      </div>

      {successMsg && (
        <motion.div
          initial={{opacity: 0, y: -6}}
          animate={{opacity: 1, y: 0}}
          role="status"
          className="glass-panel flex items-center gap-2 rounded-xl border-amber-400/35 px-3.5 py-2.5 text-xs text-amber-200"
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-amber-400" />
          <span>{successMsg}</span>
        </motion.div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        {/* Left: Add New Item Form */}
        <form
          onSubmit={handleAdd}
          className="glass-panel rounded-2xl p-4 space-y-3 lg:col-span-5"
        >
          <h2 className="text-sm font-bold text-slate-100 border-b border-white/10 pb-2">
            Add New Item
          </h2>

          <div>
            <label htmlFor="manage-item-name" className="block text-[11px] font-medium text-slate-300">
              Item Name
            </label>
            <input
              id="manage-item-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Paper Boat Aamras, Classic Ice Burst"
              className="mt-1 h-9 w-full rounded-lg border border-white/15 bg-white/[0.04] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="manage-item-cat" className="block text-[11px] font-medium text-slate-300">
                Category
              </label>
              <select
                id="manage-item-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as ItemCategory)}
                className="mt-1 h-9 w-full rounded-lg border border-white/15 bg-[#0B0D12] px-2.5 text-xs text-slate-100 focus:border-amber-400/70 focus:outline-none"
              >
                {ITEM_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="manage-item-unit" className="block text-[11px] font-medium text-slate-300">
                Unit
              </label>
              <select
                id="manage-item-unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value as ItemUnit)}
                className="mt-1 h-9 w-full rounded-lg border border-white/15 bg-[#0B0D12] px-2.5 text-xs text-slate-100 focus:border-amber-400/70 focus:outline-none"
              >
                {ITEM_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="manage-item-rate" className="block text-[11px] font-medium text-slate-300">
              Default Purchase Rate (₹)
            </label>
            <input
              id="manage-item-rate"
              type="number"
              min={0}
              step="0.01"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              placeholder="0"
              className="mt-1 h-9 w-full rounded-lg border border-white/15 bg-white/[0.04] px-3 text-xs font-mono-num text-slate-100 placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="gloss-btn-gold flex h-9 w-full items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-transform active:scale-[0.98] disabled:opacity-50 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{submitting ? 'Adding...' : 'Add Item'}</span>
          </button>
        </form>

        {/* Right: Existing Items List with Delete */}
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
              placeholder="Search items to manage or delete..."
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

          <div className="glass-panel overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <span className="text-xs font-bold text-slate-100">
                Shop Items ({filteredItems.length})
              </span>
              <span className="text-[11px] text-slate-400">Synced with purchase quick list</span>
            </div>

            {filteredItems.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No items match your search.
              </div>
            ) : (
              <div className="divide-y divide-white/[0.06]">
                <AnimatePresence initial={false}>
                  {filteredItems.map((item) => (
                    <motion.div
                      key={item.id}
                      initial={{opacity: 0, y: 6}}
                      animate={{opacity: 1, y: 0}}
                      exit={{opacity: 0, x: -14}}
                      transition={{duration: 0.16}}
                      className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-white/[0.03]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-100">{item.name}</p>
                        <p className="mt-0.5 truncate text-[11px] text-slate-400">
                          {item.category} · {item.unit} ·{' '}
                          <span className="font-mono-num text-amber-300">
                            {formatRupees(item.lastCostPrice)}
                          </span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setItemToDelete(item)}
                        className="gloss-btn-glass inline-flex h-7 items-center gap-1 rounded-lg px-2.5 text-[11px] font-medium text-rose-300 hover:border-rose-400/40 hover:bg-rose-500/15 shrink-0 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {itemToDelete && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.15}}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-item-title"
          >
            <motion.div
              initial={{opacity: 0, scale: 0.96, y: 8}}
              animate={{opacity: 1, scale: 1, y: 0}}
              exit={{opacity: 0, scale: 0.96, y: 8}}
              transition={{duration: 0.16}}
              className="glass-panel w-full max-w-sm rounded-2xl p-5 shadow-2xl"
            >
              <h3 id="delete-item-title" className="text-sm font-bold text-slate-50">
                Delete &ldquo;{itemToDelete.name}&rdquo;?
              </h3>
              <p className="mt-1.5 text-xs text-slate-300">
                It will be removed from your quick-pick list on Add Purchase. Past bills in Reports
                stay saved.
              </p>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setItemToDelete(null)}
                  className="gloss-btn-glass h-8 rounded-lg px-3.5 text-xs font-medium text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const id = itemToDelete.id;
                    setItemToDelete(null);
                    await onDeleteCatalogItem(id);
                  }}
                  className="h-8 rounded-lg border border-rose-400/40 bg-rose-600/90 px-4 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer"
                >
                  Delete Item
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
