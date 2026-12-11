import { Clock, MapPin, Phone, Store, Truck, X } from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import type { FulfillmentMode } from '../types/grocery';

interface StoreHeaderProps {
  fulfillmentMode: FulfillmentMode;
  onFulfillmentChange: (mode: FulfillmentMode) => void;
  showDemoBanner: boolean;
  onDismissDemoBanner: () => void;
}

export function StoreHeader({
  fulfillmentMode,
  onFulfillmentChange,
  showDemoBanner,
  onDismissDemoBanner,
}: StoreHeaderProps) {
  const primaryAreasText = STORE_CONFIG.primaryAreas.join(' & ');

  return (
    <header className="bg-white border-b border-[#E4E1DA]">
      {showDemoBanner && (
        <div className="bg-[#1B4332] text-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 text-xs leading-snug sm:px-6">
            <p className="font-normal text-white/95">{STORE_CONFIG.demoNoticeText}</p>
            <button
              type="button"
              onClick={onDismissDemoBanner}
              aria-label="Dismiss preview notice"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] text-white/80 transition-colors duration-150 hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
        <div className="flex flex-col gap-3.5 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <div className="flex items-baseline justify-between gap-3 md:justify-start">
              <h1 className="text-[22px] font-bold tracking-tight text-[#18181B] sm:text-2xl">
                {STORE_CONFIG.storeName}
              </h1>
              <a
                href={STORE_CONFIG.telHref}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-[6px] border border-[#E4E1DA] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#18181B] transition-colors duration-150 hover:border-[#1B4332] hover:text-[#1B4332] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] md:hidden"
              >
                <Phone className="h-3.5 w-3.5 text-[#1B4332]" />
                <span>Call Store</span>
              </a>
            </div>

            <p className="mt-0.5 text-sm font-medium text-[#52525B]">
              {STORE_CONFIG.tagline}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#52525B]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#1B4332]" />
                <span>
                  {primaryAreasText}, {STORE_CONFIG.city}
                </span>
              </span>
              <span aria-hidden="true" className="hidden text-[#E4E1DA] sm:inline">
                |
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#52525B]" />
                <span>{STORE_CONFIG.storeTimings}</span>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Order fulfillment method"
              className="grid w-full grid-cols-2 rounded-[6px] border border-[#E4E1DA] bg-[#FAF9F6] p-1 sm:w-auto"
            >
              <button
                type="button"
                onClick={() => onFulfillmentChange('delivery')}
                aria-pressed={fulfillmentMode === 'delivery'}
                className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 whitespace-nowrap rounded-[5px] px-3 py-1.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1B4332] ${
                  fulfillmentMode === 'delivery'
                    ? 'bg-[#1B4332] text-white'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                <Truck className="h-3.5 w-3.5 shrink-0" />
                <span>Home Delivery</span>
              </button>
              <button
                type="button"
                onClick={() => onFulfillmentChange('pickup')}
                aria-pressed={fulfillmentMode === 'pickup'}
                className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 whitespace-nowrap rounded-[5px] px-3 py-1.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1B4332] ${
                  fulfillmentMode === 'pickup'
                    ? 'bg-[#1B4332] text-white'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                <Store className="h-3.5 w-3.5 shrink-0" />
                <span>Store Pickup</span>
              </button>
            </div>

            <a
              href={STORE_CONFIG.telHref}
              className="hidden min-h-[44px] shrink-0 items-center gap-2 rounded-[6px] border border-[#E4E1DA] bg-white px-3.5 py-2 text-xs font-semibold text-[#18181B] transition-colors duration-150 hover:border-[#1B4332] hover:text-[#1B4332] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] md:inline-flex"
            >
              <Phone className="h-3.5 w-3.5 text-[#1B4332]" />
              <span className="tabular-nums">{STORE_CONFIG.displayPhone}</span>
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-[#E4E1DA] bg-[#FAF9F6]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs text-[#18181B] sm:px-6">
          <p className="font-medium">
            {fulfillmentMode === 'pickup' ? (
              <>
                Store Pickup selected: Quick counter pickup at {STORE_CONFIG.storeName} | No
                minimum order
              </>
            ) : (
              <>
                Free delivery above{' '}
                <span className="tabular-nums font-semibold text-[#1B4332]">
                  ₹{STORE_CONFIG.freeDeliveryThreshold}
                </span>{' '}
                in {primaryAreasText} | No login needed
              </>
            )}
          </p>
          <span className="hidden text-[#52525B] sm:inline">
            Pay by Cash or UPI on delivery
          </span>
        </div>
      </div>
    </header>
  );
}
