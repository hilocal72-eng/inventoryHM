import React, {useCallback, useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {BarChart3, Boxes, PlusCircle} from 'lucide-react';
import {
  addCatalogItem,
  deleteCatalogItem,
  deletePurchaseBill,
  initializeDatabase,
  loadAllData,
  savePurchaseBill,
} from './db/shopDb';
import type {
  CatalogItem,
  ItemCategory,
  ItemUnit,
  PurchaseBill,
  ScreenId,
} from './types/shop';
import {AddPurchaseView, type PurchaseDraftLine} from './components/AddPurchaseView';
import {ManageItemsView} from './components/ManageItemsView';
import {ReportsView} from './components/ReportsView';
import {QuickSearchBar} from './components/QuickSearchBar';
import {PWAInstallButton} from './components/PWAInstallButton';
import {OfflineIndicator} from './components/OfflineIndicator';
import {BetelLeaf} from './components/BetelLeaf';

const NAV_TABS: Array<{id: ScreenId; label: string; icon: React.ReactNode}> = [
  {id: 'purchase', label: 'Add Purchase', icon: <PlusCircle className="h-4 w-4" />},
  {id: 'items', label: 'Items', icon: <Boxes className="h-4 w-4" />},
  {id: 'report', label: 'Reports', icon: <BarChart3 className="h-4 w-4" />},
];

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('purchase');
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [bills, setBills] = useState<PurchaseBill[]>([]);

  const [draftLines, setDraftLines] = useState<PurchaseDraftLine[]>([]);
  const [selectedBill, setSelectedBill] = useState<PurchaseBill | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const refreshData = useCallback(async () => {
    const data = await loadAllData();
    setItems(data.items);
    setBills(data.bills);
  }, []);

  useEffect(() => {
    let mounted = true;
    initializeDatabase()
      .then((data) => {
        if (!mounted) return;
        setItems(data.items);
        setBills(data.bills);
        setLoading(false);
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleAddCatalogItem = async (params: {
    name: string;
    category: ItemCategory;
    unit: ItemUnit;
    lastCostPrice: number;
  }) => {
    const created = await addCatalogItem(params);
    await refreshData();
    showToast(`Added ${created.name}`);
    return created;
  };

  const handleDeleteCatalogItem = async (itemId: string) => {
    await deleteCatalogItem(itemId);
    setDraftLines((prev) => prev.filter((line) => line.itemId !== itemId));
    await refreshData();
    showToast('Item deleted');
  };

  const handleSaveBill = async (params: {
    supplier: string;
    note: string;
    purchasedAt: string;
    lines: PurchaseDraftLine[];
  }) => {
    const saved = await savePurchaseBill(params);
    setDraftLines([]);
    await refreshData();
    showToast(`Saved ${saved.billNumber}`);
  };

  const handleDeleteBill = async (billId: string) => {
    await deletePurchaseBill(billId);
    await refreshData();
    showToast('Purchase bill deleted');
  };

  const handleAddItemFromSearch = (item: CatalogItem) => {
    setDraftLines((prev) => {
      const exists = prev.find((p) => p.itemId === item.id);
      if (exists) {
        return prev.map((p) =>
          p.itemId === item.id ? {...p, quantity: p.quantity + 1} : p,
        );
      }
      return [...prev, {itemId: item.id, quantity: 1, unitCost: item.lastCostPrice}];
    });
    setScreen('purchase');
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#050608] text-slate-50 pb-20 md:pb-10">
      {/* Full-viewport translucent ambient light wave backdrop + side glossy betel leaves */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <img
          src="/assets/aistudio/Screenshot_2026-12-03_at_12.26.16_PM_b9b8c773.png"
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#050608]/50 via-[#050608]/75 to-[#050608]/95" />

        {/* Ambient glossy betel leaves on left & right sides */}
        <motion.div
          animate={{y: [0, -8, 0], rotate: [-14, -10, -14]}}
          transition={{duration: 7, repeat: Infinity, ease: 'easeInOut'}}
          className="absolute -left-10 top-24 opacity-30 blur-[0.5px] sm:-left-6 sm:top-28"
        >
          <BetelLeaf uid="side-left-top" className="h-44 w-44 sm:h-60 sm:w-60 drop-shadow-[0_0_24px_rgba(16,185,129,0.28)]" />
        </motion.div>

        <motion.div
          animate={{y: [0, 8, 0], rotate: [16, 12, 16]}}
          transition={{duration: 8, repeat: Infinity, ease: 'easeInOut'}}
          className="absolute -right-10 top-24 opacity-30 blur-[0.5px] sm:-right-6 sm:top-28"
        >
          <BetelLeaf uid="side-right-top" flip className="h-44 w-44 sm:h-60 sm:w-60 drop-shadow-[0_0_24px_rgba(16,185,129,0.28)]" />
        </motion.div>

        <motion.div
          animate={{y: [0, 6, 0], rotate: [12, 16, 12]}}
          transition={{duration: 9, repeat: Infinity, ease: 'easeInOut'}}
          className="hidden lg:block absolute -left-8 bottom-12 opacity-20"
        >
          <BetelLeaf uid="side-left-bot" className="h-48 w-48 drop-shadow-[0_0_20px_rgba(16,185,129,0.2)]" />
        </motion.div>

        <motion.div
          animate={{y: [0, -6, 0], rotate: [-12, -16, -12]}}
          transition={{duration: 8.5, repeat: Infinity, ease: 'easeInOut'}}
          className="hidden lg:block absolute -right-8 bottom-12 opacity-20"
        >
          <BetelLeaf uid="side-right-bot" flip className="h-48 w-48 drop-shadow-[0_0_20px_rgba(16,185,129,0.2)]" />
        </motion.div>
      </div>

      {/* Centered Shop Header with Glossy Betel Leaves Flanking the Shop Name */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#07090D]/65 backdrop-blur-xl">
        <div className="mx-auto grid h-13 max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 sm:px-6 lg:px-8">
          {/* Left Zone: Desktop Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-5 text-xs font-medium justify-self-start"
          >
            {NAV_TABS.map((tab) => {
              const active = screen === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setScreen(tab.id)}
                  className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-amber-300 font-semibold' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {tab.label}
                  {tab.id === 'purchase' && draftLines.length > 0
                    ? ` (${draftLines.length})`
                    : ''}
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      aria-hidden="true"
                      transition={{type: 'spring', stiffness: 420, damping: 32}}
                      className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-amber-400"
                    />
                  )}
                </button>
              );
            })}
          </nav>
          <div className="md:hidden" />

          {/* Center Zone: Fancy Animated Shop Name + Glossy Betel Leaves on Both Sides */}
          <motion.button
            type="button"
            initial={{opacity: 0, y: -4}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.35}}
            whileHover={{scale: 1.02}}
            whileTap={{scale: 0.98}}
            onClick={() => setScreen('purchase')}
            className="flex items-center justify-center gap-2 sm:gap-2.5 justify-self-center cursor-pointer"
          >
            <motion.span
              animate={{rotate: [-16, -10, -16]}}
              transition={{duration: 4.5, repeat: Infinity, ease: 'easeInOut'}}
              className="inline-flex shrink-0"
            >
              <BetelLeaf
                uid="hdr-left"
                className="h-6 w-6 sm:h-7 sm:w-7 drop-shadow-[0_2px_8px_rgba(16,185,129,0.5)]"
              />
            </motion.span>

            <span className="fancy-shop-title text-base sm:text-xl font-bold tracking-wider whitespace-nowrap shrink-0">
              HM Pan Mahal
            </span>

            <motion.span
              animate={{rotate: [16, 10, 16]}}
              transition={{duration: 4.5, repeat: Infinity, ease: 'easeInOut'}}
              className="inline-flex shrink-0"
            >
              <BetelLeaf
                uid="hdr-right"
                flip
                className="h-6 w-6 sm:h-7 sm:w-7 drop-shadow-[0_2px_8px_rgba(16,185,129,0.5)]"
              />
            </motion.span>
          </motion.button>

          {/* Right Zone: Primary Action / Install */}
          <div className="flex items-center gap-2 justify-self-end shrink-0">
            <div className="md:hidden">
              <PWAInstallButton />
            </div>
            <button
              type="button"
              onClick={() => setScreen(screen === 'purchase' ? 'report' : 'purchase')}
              className="gloss-btn-gold hidden md:inline-flex h-8 items-center rounded-lg px-3 text-[11px] font-semibold transition-transform active:scale-[0.97] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {screen === 'purchase' ? 'View Reports' : '+ Add Purchase'}
            </button>
          </div>
        </div>
      </header>

      {/* Quick Search & Install Toolbar */}
      <div className="relative z-20 mx-auto max-w-6xl px-4 pt-3.5 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <QuickSearchBar
            items={items}
            bills={bills}
            onNavigate={(next) => setScreen(next)}
            onAddItemToDraft={handleAddItemFromSearch}
            onSelectBill={(bill) => {
              setScreen('report');
              setSelectedBill(bill);
            }}
          />

          <div className="hidden md:flex items-center gap-2 shrink-0">
            <PWAInstallButton />
          </div>
        </div>
      </div>

      {/* Main Content with Smooth Screen Transitions */}
      <main className="relative z-10 mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8">
        {loading ? (
          <div className="space-y-3">
            <div className="h-7 w-44 rounded-lg bg-white/10" />
            <div className="h-56 rounded-2xl border border-white/10 bg-white/[0.04]" />
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={screen}
              initial={{opacity: 0, y: 8}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -6}}
              transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
            >
              {screen === 'purchase' && (
                <AddPurchaseView
                  items={items}
                  draftLines={draftLines}
                  onChangeDraftLines={setDraftLines}
                  onSaveBill={handleSaveBill}
                  onGoToReport={() => setScreen('report')}
                />
              )}

              {screen === 'items' && (
                <ManageItemsView
                  items={items}
                  onAddCatalogItem={handleAddCatalogItem}
                  onDeleteCatalogItem={handleDeleteCatalogItem}
                />
              )}

              {screen === 'report' && (
                <ReportsView
                  bills={bills}
                  selectedBill={selectedBill}
                  onSelectBill={setSelectedBill}
                  onGoToAddPurchase={() => setScreen('purchase')}
                  onDeleteBill={handleDeleteBill}
                />
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-[#07090D]/80 backdrop-blur-xl md:hidden pb-safe"
      >
        <div className="grid h-14 grid-cols-3 items-center">
          {NAV_TABS.map((tab) => {
            const active = screen === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScreen(tab.id)}
                className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                  active ? 'text-amber-300 font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.icon}
                <span className="truncate">
                  {tab.label}
                  {tab.id === 'purchase' && draftLines.length > 0
                    ? ` (${draftLines.length})`
                    : ''}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Toast confirmation */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{opacity: 0, y: 10, scale: 0.96}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 8, scale: 0.96}}
            transition={{duration: 0.16}}
            role="status"
            className="glass-panel fixed bottom-16 right-4 z-50 rounded-xl border-amber-400/35 px-3.5 py-2 text-xs font-medium text-amber-200 shadow-xl md:bottom-5"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <OfflineIndicator />
    </div>
  );
}
