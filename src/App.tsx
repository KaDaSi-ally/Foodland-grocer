import { useMemo, useState } from 'react';
import { Check, Phone, RotateCcw } from 'lucide-react';
import { CartBar } from './components/CartBar';
import { CheckoutDrawer } from './components/CheckoutDrawer';
import { ComboStrip } from './components/ComboStrip';
import { ProductRow } from './components/ProductRow';
import { SearchAndTabs, type ActiveTab } from './components/SearchAndTabs';
import { StoreHeader } from './components/StoreHeader';
import { STORE_CONFIG } from './config/store';
import { CATALOG, CATEGORIES } from './data/catalog';
import { useCart } from './hooks/useCart';
import type { CategoryId, FulfillmentMode, GroceryItem } from './types/grocery';
import { formatRupees } from './utils/whatsapp';

const CATEGORY_LABEL_MAP: Record<CategoryId, string> = CATEGORIES.reduce(
  (acc, cat) => {
    acc[cat.id] = cat.label;
    return acc;
  },
  {} as Record<CategoryId, string>
);

export default function App() {
  const {
    cart,
    cartLines,
    lastOrder,
    totalItems,
    subtotal,
    totalMrp,
    totalSavings,
    amountToFreeDelivery,
    isFreeDeliveryUnlocked,
    increment,
    decrement,
    addCombo,
    clearCart,
    saveCurrentAsLastOrder,
    restoreLastOrder,
  } = useCart();

  const [fulfillmentMode, setFulfillmentMode] = useState<FulfillmentMode>('delivery');
  const [showDemoBanner, setShowDemoBanner] = useState<boolean>(STORE_CONFIG.isDemoPreview);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<ActiveTab>('popular');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [reorderFeedback, setReorderFeedback] = useState(false);

  const tabCounts = useMemo(() => {
    const byCategory = {} as Record<CategoryId, number>;
    let popular = 0;

    for (const category of CATEGORIES) {
      byCategory[category.id] = 0;
    }

    for (const item of CATALOG) {
      byCategory[item.category] = (byCategory[item.category] ?? 0) + 1;
      if (item.popular) popular += 1;
    }

    return {
      popular,
      all: CATALOG.length,
      byCategory,
    };
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredItems = useMemo<GroceryItem[]>(() => {
    if (normalizedQuery.length > 0) {
      const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
      return CATALOG.filter((item) => {
        const haystack = [
          item.name,
          item.brand,
          item.packSize,
          CATEGORY_LABEL_MAP[item.category],
          item.hindiHint ?? '',
        ]
          .join(' ')
          .toLowerCase();
        return tokens.every((token) => haystack.includes(token));
      });
    }

    if (activeTab === 'popular') {
      return CATALOG.filter((item) => item.popular);
    }

    if (activeTab === 'all') {
      return CATALOG;
    }

    return CATALOG.filter((item) => item.category === activeTab);
  }, [normalizedQuery, activeTab]);

  const groupedAllItems = useMemo(() => {
    if (normalizedQuery.length > 0 || activeTab !== 'all') return null;

    return CATEGORIES.map((category) => ({
      category,
      items: CATALOG.filter((item) => item.category === category.id),
    }));
  }, [normalizedQuery, activeTab]);

  const handleReorder = () => {
    const restoredCount = restoreLastOrder();
    if (restoredCount > 0) {
      setReorderFeedback(true);
      window.setTimeout(() => setReorderFeedback(false), 1800);
    }
  };

  const activeSectionTitle = useMemo(() => {
    if (normalizedQuery.length > 0) {
      return `Search results for "${searchQuery.trim()}"`;
    }
    if (activeTab === 'popular') {
      return 'Popular Daily Staples';
    }
    if (activeTab === 'all') {
      return 'Full Store Catalog';
    }
    return CATEGORY_LABEL_MAP[activeTab];
  }, [activeTab, normalizedQuery, searchQuery]);

  return (
    <div className={`min-h-screen bg-[#FAF9F6] text-[#18181B] ${totalItems > 0 ? 'pb-28' : 'pb-12'}`}>
      <StoreHeader
        fulfillmentMode={fulfillmentMode}
        onFulfillmentChange={setFulfillmentMode}
        showDemoBanner={showDemoBanner}
        onDismissDemoBanner={() => setShowDemoBanner(false)}
      />

      {/* 1-Tap Reorder Last List Bar */}
      {lastOrder && (
        <section
          aria-label="Restore previous order"
          className="mx-auto max-w-6xl px-4 pt-4 sm:px-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-[#E4E1DA] bg-white px-3.5 py-2.5 sm:px-4">
            <div className="min-w-0 text-xs sm:text-sm">
              <span className="font-semibold text-[#18181B]">Ordered before?</span>{' '}
              <span className="text-[#52525B]">
                Restore your last list (
                <span className="tabular-nums font-medium text-[#18181B]">
                  {lastOrder.itemCount} {lastOrder.itemCount === 1 ? 'item' : 'items'} ·{' '}
                  {formatRupees(lastOrder.subtotal)}
                </span>
                )
              </span>
            </div>

            <button
              type="button"
              onClick={handleReorder}
              className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-[6px] px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] ${
                reorderFeedback
                  ? 'bg-[#DCFCE7] text-[#15803D]'
                  : 'border border-[#1B4332] bg-white text-[#1B4332] hover:bg-[#1B4332] hover:text-white'
              }`}
            >
              {reorderFeedback ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>List Restored</span>
                </>
              ) : (
                <>
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reorder</span>
                </>
              )}
            </button>
          </div>
        </section>
      )}

      {/* Monthly Ration Combos Strip (hide while actively typing search to focus results) */}
      {normalizedQuery.length === 0 && <ComboStrip onAddCombo={addCombo} />}

      {/* Sticky Search & Category Navigation */}
      <SearchAndTabs
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        counts={tabCounts}
        matchingSearchCount={filteredItems.length}
      />

      {/* Main Catalog Ledger */}
      <main className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">
        {groupedAllItems ? (
          <div className="space-y-6">
            {groupedAllItems.map(({ category, items }) => (
              <section key={category.id} aria-labelledby={`cat-${category.id}`}>
                <div className="mb-2 flex items-baseline justify-between gap-2">
                  <h2
                    id={`cat-${category.id}`}
                    className="text-base font-bold tracking-tight text-[#18181B]"
                  >
                    {category.label}
                  </h2>
                  <span className="tabular-nums text-xs font-medium text-[#52525B]">
                    {items.length} items
                  </span>
                </div>

                <div className="overflow-hidden rounded-[8px] border border-[#E4E1DA] bg-white">
                  <div className="grid grid-cols-1 divide-y divide-[#E4E1DA] lg:grid-cols-2 lg:divide-y-0">
                    {items.map((item, idx) => (
                      <div
                        key={item.id}
                        className={`lg:border-b lg:border-[#E4E1DA] ${
                          idx % 2 === 0 ? 'lg:border-r lg:border-[#E4E1DA]' : ''
                        }`}
                      >
                        <ProductRow
                          item={item}
                          qty={cart[item.id] ?? 0}
                          onIncrement={increment}
                          onDecrement={decrement}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            ))}
          </div>
        ) : (
          <section aria-labelledby="catalog-section-heading">
            <div className="mb-2.5 flex items-baseline justify-between gap-2">
              <h2
                id="catalog-section-heading"
                className="text-base font-bold tracking-tight text-[#18181B]"
              >
                {activeSectionTitle}
              </h2>
              <span className="tabular-nums text-xs font-medium text-[#52525B]">
                {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'}
              </span>
            </div>

            {filteredItems.length === 0 ? (
              <div className="rounded-[8px] border border-[#E4E1DA] bg-white px-5 py-10 text-center">
                <p className="text-sm font-semibold text-[#18181B]">
                  No items matched &ldquo;{searchQuery.trim()}&rdquo;
                </p>
                <p className="mt-1 text-xs text-[#52525B]">
                  Try searching in simple English or Hindi (for example: atta, chawal, chini,
                  sarson tel, sabun, or Maggi). You can also type unlisted loose items directly
                  in the checkout bill note.
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="inline-flex min-h-[40px] items-center justify-center rounded-[6px] bg-[#1B4332] px-4 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#143326]"
                  >
                    Clear Search
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setActiveTab('all');
                    }}
                    className="inline-flex min-h-[40px] items-center justify-center rounded-[6px] border border-[#E4E1DA] bg-white px-4 text-xs font-semibold text-[#18181B] transition-colors duration-150 hover:border-[#1B4332] hover:text-[#1B4332]"
                  >
                    View All 150 Items
                  </button>
                </div>
              </div>
            ) : (
              <div className="overflow-hidden rounded-[8px] border border-[#E4E1DA] bg-white">
                <div className="grid grid-cols-1 divide-y divide-[#E4E1DA] lg:grid-cols-2 lg:divide-y-0">
                  {filteredItems.map((item, idx) => (
                    <div
                      key={item.id}
                      className={`lg:border-b lg:border-[#E4E1DA] ${
                        idx % 2 === 0 ? 'lg:border-r lg:border-[#E4E1DA]' : ''
                      }`}
                    >
                      <ProductRow
                        item={item}
                        qty={cart[item.id] ?? 0}
                        onIncrement={increment}
                        onDecrement={decrement}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {normalizedQuery.length === 0 && activeTab === 'popular' && (
              <div className="mt-4 flex items-center justify-between rounded-[6px] border border-[#E4E1DA] bg-white px-4 py-3">
                <p className="text-xs text-[#52525B] sm:text-sm">
                  Looking for more brands or household items? Browse all{' '}
                  <span className="tabular-nums font-semibold text-[#18181B]">
                    {tabCounts.all}
                  </span>{' '}
                  items across 10 categories.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('all')}
                  className="ml-3 inline-flex min-h-[38px] shrink-0 items-center justify-center rounded-[6px] border border-[#1B4332] bg-white px-3.5 text-xs font-semibold text-[#1B4332] transition-colors duration-150 hover:bg-[#1B4332] hover:text-white"
                >
                  View All 150
                </button>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Quiet Store Footer */}
      <footer className="mx-auto mt-10 max-w-6xl border-t border-[#E4E1DA] px-4 pt-6 text-xs text-[#52525B] sm:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold text-[#18181B]">{STORE_CONFIG.storeName}</p>
            <p className="mt-0.5">
              Serving {STORE_CONFIG.primaryAreas.join(' & ')}, {STORE_CONFIG.city} ·{' '}
              {STORE_CONFIG.storeTimings}
            </p>
          </div>
          <a
            href={STORE_CONFIG.telHref}
            className="inline-flex min-h-[38px] w-fit items-center gap-1.5 rounded-[6px] border border-[#E4E1DA] bg-white px-3 py-1.5 font-semibold text-[#18181B] transition-colors duration-150 hover:border-[#1B4332] hover:text-[#1B4332]"
          >
            <Phone className="h-3.5 w-3.5 text-[#1B4332]" />
            <span className="tabular-nums">{STORE_CONFIG.displayPhone}</span>
          </a>
        </div>
      </footer>

      {/* Sticky Bottom Cart Bar */}
      {!isCheckoutOpen && (
        <CartBar
          totalItems={totalItems}
          subtotal={subtotal}
          totalSavings={totalSavings}
          amountToFreeDelivery={amountToFreeDelivery}
          isFreeDeliveryUnlocked={isFreeDeliveryUnlocked}
          fulfillmentMode={fulfillmentMode}
          onOpenCheckout={() => setIsCheckoutOpen(true)}
        />
      )}

      {/* Slide-up WhatsApp Checkout Drawer */}
      <CheckoutDrawer
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartLines={cartLines}
        totalItems={totalItems}
        subtotal={subtotal}
        totalMrp={totalMrp}
        totalSavings={totalSavings}
        amountToFreeDelivery={amountToFreeDelivery}
        fulfillmentMode={fulfillmentMode}
        onFulfillmentChange={setFulfillmentMode}
        onIncrement={increment}
        onDecrement={decrement}
        onClearCart={clearCart}
        onOrderSubmitted={saveCurrentAsLastOrder}
      />
    </div>
  );
}
