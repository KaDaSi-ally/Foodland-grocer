import { ChevronRight, ShoppingBag } from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import type { FulfillmentMode } from '../types/grocery';
import { formatRupees } from '../utils/whatsapp';

interface CartBarProps {
  totalItems: number;
  subtotal: number;
  totalSavings: number;
  amountToFreeDelivery: number;
  isFreeDeliveryUnlocked: boolean;
  fulfillmentMode: FulfillmentMode;
  onOpenCheckout: () => void;
}

export function CartBar({
  totalItems,
  subtotal,
  totalSavings,
  amountToFreeDelivery,
  isFreeDeliveryUnlocked,
  fulfillmentMode,
  onOpenCheckout,
}: CartBarProps) {
  if (totalItems <= 0) return null;

  const progressPct =
    fulfillmentMode === 'pickup'
      ? 100
      : Math.min(100, Math.round((subtotal / STORE_CONFIG.freeDeliveryThreshold) * 100));

  return (
    <div
      role="region"
      aria-label="Shopping basket summary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E4E1DA] bg-white shadow-[0_-4px_16px_rgba(24,24,27,0.08)]"
    >
      <div className="h-1 w-full bg-[#E4E1DA]">
        <div
          className="h-full bg-[#1B4332] transition-all duration-150"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="mx-auto max-w-6xl px-4 py-2.5 sm:px-6">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-medium">
          {fulfillmentMode === 'pickup' ? (
            <span className="text-[#15803D]">
              Store Pickup selected: Free counter pickup at {STORE_CONFIG.storeName}
            </span>
          ) : isFreeDeliveryUnlocked ? (
            <span className="text-[#15803D]">
              Free delivery unlocked in {STORE_CONFIG.primaryAreas.join(' & ')}
            </span>
          ) : (
            <span className="text-[#52525B]">
              Add{' '}
              <span className="tabular-nums font-semibold text-[#18181B]">
                {formatRupees(amountToFreeDelivery)}
              </span>{' '}
              more for free delivery
            </span>
          )}
          {totalSavings > 0 && (
            <span className="tabular-nums shrink-0 font-semibold text-[#15803D]">
              You save {formatRupees(totalSavings)}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-bold text-[#18181B] sm:text-base">
              <ShoppingBag className="h-4 w-4 shrink-0 text-[#1B4332]" />
              <span className="tabular-nums">
                {totalItems} {totalItems === 1 ? 'item' : 'items'}
              </span>
              <span aria-hidden="true" className="text-[#E4E1DA]">
                ·
              </span>
              <span className="tabular-nums">{formatRupees(subtotal)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenCheckout}
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-[6px] bg-[#1B4332] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#143326] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
          >
            <span>Review Bill</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
