import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Copy,
  ExternalLink,
  Link2,
  Loader2,
  LocateFixed,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import type {
  CartLine,
  CheckoutFormData,
  FulfillmentMode,
  OutOfStockPreference,
} from '../types/grocery';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  formatRupees,
} from '../utils/whatsapp';

const CUSTOMER_STORAGE_KEY = 'foodland_grocer_customer_v2';

interface StoredCustomerInfo {
  customerName: string;
  addressNote: string;
  callIfUnavailable: boolean;
}

function loadSavedCustomer(): Partial<StoredCustomerInfo> {
  try {
    const raw = window.localStorage.getItem(CUSTOMER_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<StoredCustomerInfo>;
  } catch {
    return {};
  }
}

function normalizeGoogleMapsUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    const host = parsed.hostname.toLowerCase();
    const isAllowedHost =
      host === 'maps.google.com' ||
      host === 'maps.app.goo.gl' ||
      host === 'goo.gl' ||
      host === 'google.com' ||
      host === 'www.google.com' ||
      host.endsWith('.google.com') ||
      host.endsWith('.google.co.in');
    if (!isAllowedHost) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

interface CheckoutDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartLines: CartLine[];
  totalItems: number;
  subtotal: number;
  totalMrp: number;
  totalSavings: number;
  amountToFreeDelivery: number;
  fulfillmentMode: FulfillmentMode;
  onFulfillmentChange: (mode: FulfillmentMode) => void;
  onIncrement: (itemId: string) => void;
  onDecrement: (itemId: string) => void;
  onClearCart: () => void;
  onOrderSubmitted: () => void;
}

export function CheckoutDrawer({
  isOpen,
  onClose,
  cartLines,
  totalItems,
  subtotal,
  totalSavings,
  amountToFreeDelivery,
  fulfillmentMode,
  onFulfillmentChange,
  onIncrement,
  onDecrement,
  onClearCart,
  onOrderSubmitted,
}: CheckoutDrawerProps) {
  const saved = useMemo(() => loadSavedCustomer(), []);

  const [step, setStep] = useState<1 | 2>(1);
  const [showExtraNoteInput, setShowExtraNoteInput] = useState(false);
  const [extraItemsNote, setExtraItemsNote] = useState('');

  const [customerName, setCustomerName] = useState(saved.customerName ?? '');
  const [addressNote, setAddressNote] = useState(saved.addressNote ?? '');
  const [callIfUnavailable, setCallIfUnavailable] = useState<boolean>(
    saved.callIfUnavailable ?? true
  );

  // Browser GPS & optional manual Google Maps pin state
  const [locationUrl, setLocationUrl] = useState('');
  const [locationAccuracy, setLocationAccuracy] = useState<number | null>(null);
  const [isFetchingGps, setIsFetchingGps] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [showManualMapInput, setShowManualMapInput] = useState(false);
  const [manualMapDraft, setManualMapDraft] = useState('');
  const [manualMapError, setManualMapError] = useState<string | null>(null);

  const [errors, setErrors] = useState<{ customerName?: string; location?: string }>({});
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);
  const [copiedBill, setCopiedBill] = useState(false);

  // Lock background scroll cleanly while open
  useEffect(() => {
    if (!isOpen) return;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';

    return () => {
      html.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Close drawer on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  // Reset transient drawer state when closed
  useEffect(() => {
    if (!isOpen) {
      setStep(1);
      setSubmittedUrl(null);
      setCopiedBill(false);
      setErrors({});
      setShowManualMapInput(false);
      setManualMapError(null);
    }
  }, [isOpen]);

  // If basket becomes empty while on Step 2, return to Step 1
  useEffect(() => {
    if (cartLines.length === 0 && step === 2) {
      setStep(1);
    }
  }, [cartLines.length, step]);

  if (!isOpen) return null;

  const isPickup = fulfillmentMode === 'pickup';
  const isFreeDelivery = !isPickup && subtotal >= STORE_CONFIG.freeDeliveryThreshold;
  const hasPinnedLocation = locationUrl.trim().length > 0;
  const outOfStockPref: OutOfStockPreference = callIfUnavailable ? 'call' : 'substitute';

  const formData: CheckoutFormData = {
    customerName,
    fulfillmentMode,
    addressNote: isPickup ? '' : addressNote,
    locationUrl: !isPickup && hasPinnedLocation ? locationUrl : undefined,
    extraItemsNote,
    outOfStockPref,
  };

  const billMessage = buildWhatsAppOrderMessage({
    lines: cartLines,
    subtotal,
    totalSavings,
    totalItems,
    form: formData,
  });

  const handleModeSwitch = (mode: FulfillmentMode) => {
    onFulfillmentChange(mode);
    if (mode === 'pickup') {
      setErrors((prev) => ({ ...prev, location: undefined }));
    }
  };

  const handleFetchGpsLocation = () => {
    setGpsError(null);
    setManualMapError(null);

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsError(
        'Could not access GPS. Please turn on location or type your landmark below.'
      );
      return;
    }

    setIsFetchingGps(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude.toFixed(6);
        const lng = position.coords.longitude.toFixed(6);
        const generatedUrl = `https://maps.google.com/?q=${lat},${lng}`;
        const acc =
          typeof position.coords.accuracy === 'number' &&
          Number.isFinite(position.coords.accuracy)
            ? Math.round(position.coords.accuracy)
            : null;

        setLocationUrl(generatedUrl);
        setLocationAccuracy(acc);
        setIsFetchingGps(false);
        setShowManualMapInput(false);
        setManualMapDraft('');
        setGpsError(null);
        // Clear any address validation error immediately once GPS is pinned
        setErrors((prev) => ({ ...prev, location: undefined }));
      },
      () => {
        setIsFetchingGps(false);
        setGpsError(
          'Could not access GPS. Please turn on location or type your landmark below.'
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const handleRemoveLocation = () => {
    setLocationUrl('');
    setLocationAccuracy(null);
    setGpsError(null);
    setManualMapError(null);
  };

  const handleApplyManualMapLink = () => {
    const validated = normalizeGoogleMapsUrl(manualMapDraft);
    if (!validated) {
      setManualMapError(
        'Please paste a valid Google Maps link (e.g., https://maps.app.goo.gl/...).'
      );
      return;
    }
    setLocationUrl(validated);
    setLocationAccuracy(null);
    setManualMapError(null);
    setGpsError(null);
    setShowManualMapInput(false);
    setManualMapDraft('');
    // Clear any address validation error immediately once map link is pinned
    setErrors((prev) => ({ ...prev, location: undefined }));
  };

  const validateStep2 = (): boolean => {
    const nextErrors: { customerName?: string; location?: string } = {};

    if (!customerName.trim()) {
      nextErrors.customerName = 'Please enter your name so the store can confirm your order.';
    }

    // OR condition for Home Delivery: require EITHER a pinned location OR a typed address/landmark
    if (!isPickup && !hasPinnedLocation && !addressNote.trim()) {
      nextErrors.location =
        'Please pin your GPS location above or enter your house number and landmark.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartLines.length === 0) return;
    if (!validateStep2()) return;

    try {
      const toStore: StoredCustomerInfo = {
        customerName: customerName.trim(),
        addressNote: addressNote.trim(),
        callIfUnavailable,
      };
      window.localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(toStore));
    } catch {
      // Ignore storage errors
    }

    onOrderSubmitted();
    const waUrl = buildWhatsAppUrl(billMessage);
    setSubmittedUrl(waUrl);

    const link = document.createElement('a');
    link.href = waUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyBill = async () => {
    if (!validateStep2()) return;
    try {
      await navigator.clipboard.writeText(billMessage);
      setCopiedBill(true);
      window.setTimeout(() => setCopiedBill(false), 1800);
    } catch {
      // Clipboard not available
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex h-[100dvh] w-full items-end justify-center bg-[#18181B]/50 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-[8px] border border-[#E4E1DA] bg-[#FAF9F6] shadow-[0_12px_36px_rgba(24,24,27,0.18)] sm:max-h-[86dvh] sm:max-w-lg sm:rounded-[8px]">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E4E1DA] bg-white px-4 py-3 sm:px-5">
          {step === 1 ? (
            <>
              <div className="min-w-0">
                <h2
                  id="checkout-drawer-title"
                  className="tabular-nums text-[15px] font-bold text-[#18181B]"
                >
                  Your Basket ({totalItems} {totalItems === 1 ? 'item' : 'items'})
                </h2>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                {cartLines.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="text-xs font-medium text-[#52525B] underline-offset-2 transition-colors duration-150 hover:text-[#18181B] hover:underline"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close basket"
                  className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#E4E1DA] bg-white text-[#18181B] transition-colors duration-150 hover:bg-[#FAF9F6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setSubmittedUrl(null);
                }}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-[6px] text-xs font-semibold text-[#1B4332] transition-colors duration-150 hover:text-[#143326]"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" />
                <span>Back to items</span>
              </button>

              <div className="flex shrink-0 items-center gap-2.5">
                <span
                  id="checkout-drawer-title"
                  className="tabular-nums text-xs font-semibold text-[#18181B]"
                >
                  {totalItems} {totalItems === 1 ? 'item' : 'items'} · {formatRupees(subtotal)}
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close checkout"
                  className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#E4E1DA] bg-white text-[#18181B] transition-colors duration-150 hover:bg-[#FAF9F6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </>
          )}
        </div>

        {/* Empty State */}
        {cartLines.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <p className="text-base font-semibold text-[#18181B]">Your basket is empty</p>
            <p className="mt-1 text-xs text-[#52525B]">
              Add daily staples or a monthly ration combo to build your WhatsApp order.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 inline-flex min-h-[42px] items-center justify-center rounded-[6px] bg-[#1B4332] px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#143326]"
            >
              Browse Groceries
            </button>
          </div>
        ) : step === 1 ? (
          /* ================================================================
             STEP 1: REVIEW YOUR BILL
             ================================================================ */
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-3.5 sm:px-5">
              {/* Compact Itemized List */}
              <div className="overflow-hidden rounded-[6px] border border-[#E4E1DA] bg-white divide-y divide-[#E4E1DA]">
                {cartLines.map((line) => (
                  <div
                    key={line.item.id}
                    className="flex items-center justify-between gap-2.5 px-3 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold text-[#18181B]">
                        {line.item.brand} {line.item.name}
                      </p>
                      <p className="tabular-nums text-[11px] text-[#52525B]">
                        {line.item.packSize} · {formatRupees(line.item.price)}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5">
                      <div className="inline-flex h-8 items-center rounded-[6px] border border-[#1B4332] bg-[#FAF9F6] text-[#1B4332]">
                        <button
                          type="button"
                          onClick={() => onDecrement(line.item.id)}
                          aria-label={`Remove one ${line.item.name}`}
                          className="flex h-8 w-7 items-center justify-center rounded-l-[5px] transition-colors duration-150 hover:bg-[#1B4332] hover:text-white"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="tabular-nums min-w-[20px] text-center text-xs font-bold text-[#18181B]">
                          {line.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onIncrement(line.item.id)}
                          aria-label={`Add one ${line.item.name}`}
                          className="flex h-8 w-7 items-center justify-center rounded-r-[5px] transition-colors duration-150 hover:bg-[#1B4332] hover:text-white"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="tabular-nums w-14 text-right text-[13px] font-bold text-[#18181B]">
                        {formatRupees(line.lineTotal)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Compact Toggle for Unlisted / Loose Items */}
              <div>
                {!showExtraNoteInput && !extraItemsNote.trim() ? (
                  <button
                    type="button"
                    onClick={() => setShowExtraNoteInput(true)}
                    className="flex min-h-[38px] w-full items-center justify-center rounded-[6px] border border-dashed border-[#E4E1DA] bg-white px-3 py-2 text-xs font-medium text-[#1B4332] transition-colors duration-150 hover:border-[#1B4332]"
                  >
                    + Add unlisted / loose items (optional)
                  </button>
                ) : (
                  <div className="rounded-[6px] border border-[#E4E1DA] bg-white p-3">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="extra-items-note"
                        className="text-xs font-semibold text-[#18181B]"
                      >
                        Unlisted / loose items (Optional)
                      </label>
                      {!extraItemsNote.trim() && (
                        <button
                          type="button"
                          onClick={() => setShowExtraNoteInput(false)}
                          className="text-[11px] font-medium text-[#52525B] hover:text-[#18181B]"
                        >
                          Hide
                        </button>
                      )}
                    </div>
                    <textarea
                      id="extra-items-note"
                      rows={2}
                      value={extraItemsNote}
                      onChange={(e) => setExtraItemsNote(e.target.value)}
                      placeholder="e.g., 250g green elaichi, 1 packet sabudana"
                      className="mt-1.5 w-full rounded-[6px] border border-[#E4E1DA] bg-[#FAF9F6] px-2.5 py-2 text-xs text-[#18181B] placeholder:text-[#52525B]/75 focus:border-[#1B4332] focus:bg-white focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Delivery Status Note */}
              {!isPickup && (
                <p
                  className={`rounded-[6px] border px-3 py-2 text-xs font-medium ${
                    isFreeDelivery
                      ? 'border-[#BBF7D0] bg-[#DCFCE7]/60 text-[#15803D]'
                      : 'border-[#E4E1DA] bg-white text-[#52525B]'
                  }`}
                >
                  {isFreeDelivery ? (
                    <>
                      Free home delivery unlocked in {STORE_CONFIG.primaryAreas.join(' & ')}.
                    </>
                  ) : (
                    <>
                      Add{' '}
                      <span className="tabular-nums font-semibold text-[#18181B]">
                        {formatRupees(amountToFreeDelivery)}
                      </span>{' '}
                      more for free delivery (or switch to Store Pickup on the next step).
                    </>
                  )}
                </p>
              )}
            </div>

            {/* Step 1 Sticky Footer */}
            <div className="shrink-0 border-t border-[#E4E1DA] bg-white px-4 py-3 sm:px-5">
              <div className="mb-2.5 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-[#52525B]">Subtotal</span>
                  <span className="tabular-nums text-sm font-bold text-[#18181B]">
                    {formatRupees(subtotal)}
                  </span>
                </div>
                {totalSavings > 0 && (
                  <span className="tabular-nums rounded-[4px] bg-[#DCFCE7] px-2 py-0.5 text-[11px] font-semibold text-[#15803D]">
                    Save {formatRupees(totalSavings)}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-[6px] bg-[#1B4332] px-4 py-2.5 text-sm font-bold text-white transition-colors duration-150 hover:bg-[#143326] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
              >
                <span className="tabular-nums">
                  {isPickup
                    ? `Continue to Pickup · ${formatRupees(subtotal)}`
                    : `Continue to Delivery · ${formatRupees(subtotal)}`}
                </span>
                <ChevronRight className="h-4 w-4 shrink-0" />
              </button>
            </div>
          </div>
        ) : (
          /* ================================================================
             STEP 2: DELIVERY / PICKUP & SEND ON WHATSAPP
             ================================================================ */
          <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto overscroll-contain px-4 py-3.5 sm:px-5">
              {/* Order Type Switch */}
              <div
                role="group"
                aria-label="Order type"
                className="grid grid-cols-2 rounded-[6px] border border-[#E4E1DA] bg-white p-1"
              >
                <button
                  type="button"
                  onClick={() => handleModeSwitch('delivery')}
                  aria-pressed={fulfillmentMode === 'delivery'}
                  className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[5px] px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ${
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
                  onClick={() => handleModeSwitch('pickup')}
                  aria-pressed={fulfillmentMode === 'pickup'}
                  className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[5px] px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                    fulfillmentMode === 'pickup'
                      ? 'bg-[#1B4332] text-white'
                      : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  <Store className="h-3.5 w-3.5 shrink-0" />
                  <span>Store Pickup</span>
                </button>
              </div>

              {/* Customer Name */}
              <div>
                <label
                  htmlFor="customer-name"
                  className="block text-xs font-semibold text-[#18181B]"
                >
                  Your Name *
                </label>
                <input
                  id="customer-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    if (errors.customerName) {
                      setErrors((prev) => ({ ...prev, customerName: undefined }));
                    }
                  }}
                  placeholder="e.g., Rajesh Sharma"
                  className={`mt-1 h-10 w-full rounded-[6px] border bg-white px-3 text-sm text-[#18181B] placeholder:text-[#52525B]/70 focus:outline-none ${
                    errors.customerName
                      ? 'border-red-600 focus:border-red-600'
                      : 'border-[#E4E1DA] focus:border-[#1B4332]'
                  }`}
                />
                {errors.customerName && (
                  <p className="mt-1 text-xs text-red-700">{errors.customerName}</p>
                )}
              </div>

              {/* Location & Address Section (Home Delivery only) */}
              {!isPickup ? (
                <div className="space-y-3 rounded-[6px] border border-[#E4E1DA] bg-white p-3">
                  {/* GPS Pin or Pinned Bar */}
                  {hasPinnedLocation ? (
                    <div className="rounded-[6px] border border-[#BBF7D0] bg-[#DCFCE7] px-3 py-2 text-xs text-[#15803D]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 font-semibold">
                          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            GPS Location Pinned
                            {locationAccuracy !== null && (
                              <span className="tabular-nums font-medium">
                                {' '}
                                (~{locationAccuracy} m)
                              </span>
                            )}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <a
                            href={locationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold underline underline-offset-2 hover:text-[#143326]"
                          >
                            <span>Check Pin</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                          <button
                            type="button"
                            onClick={handleRemoveLocation}
                            className="font-semibold text-[#52525B] underline underline-offset-2 transition-colors duration-150 hover:text-[#18181B]"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <button
                        type="button"
                        onClick={handleFetchGpsLocation}
                        disabled={isFetchingGps}
                        className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-[6px] border border-[#1B4332] bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-[#1B4332] transition-colors duration-150 hover:bg-[#1B4332] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] disabled:cursor-wait disabled:opacity-70"
                      >
                        {isFetchingGps ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            <span>Fetching GPS location...</span>
                          </>
                        ) : (
                          <>
                            <LocateFixed className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>Pin Current Location (Google Maps)</span>
                          </>
                        )}
                      </button>

                      <p className="mt-1.5 text-[11px] leading-snug text-[#52525B]">
                        Helps our delivery boy reach your doorstep without calling repeatedly.
                      </p>

                      {gpsError && (
                        <p className="mt-2 rounded-[6px] border border-[#E4E1DA] bg-[#FAF9F6] px-2.5 py-1.5 text-xs text-[#52525B]">
                          {gpsError}
                        </p>
                      )}

                      <div className="mt-2">
                        {!showManualMapInput ? (
                          <button
                            type="button"
                            onClick={() => {
                              setShowManualMapInput(true);
                              setManualMapError(null);
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1B4332] underline-offset-2 hover:underline"
                          >
                            <Link2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>Ordering for someone else? Paste map link</span>
                          </button>
                        ) : (
                          <div className="space-y-1.5 pt-1">
                            <div className="flex items-center justify-between gap-2">
                              <label
                                htmlFor="manual-map-link"
                                className="text-[11px] font-medium text-[#52525B]"
                              >
                                Paste Google Maps Link
                              </label>
                              <button
                                type="button"
                                onClick={() => {
                                  setShowManualMapInput(false);
                                  setManualMapDraft('');
                                  setManualMapError(null);
                                }}
                                className="text-[11px] font-medium text-[#52525B] hover:text-[#18181B]"
                              >
                                Cancel
                              </button>
                            </div>
                            <div className="flex gap-2">
                              <input
                                id="manual-map-link"
                                type="url"
                                value={manualMapDraft}
                                onChange={(e) => {
                                  setManualMapDraft(e.target.value);
                                  if (manualMapError) setManualMapError(null);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleApplyManualMapLink();
                                  }
                                }}
                                placeholder="https://maps.app.goo.gl/..."
                                className="h-9 min-w-0 flex-1 rounded-[6px] border border-[#E4E1DA] bg-[#FAF9F6] px-2.5 text-xs text-[#18181B] placeholder:text-[#52525B]/70 focus:border-[#1B4332] focus:bg-white focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={handleApplyManualMapLink}
                                className="inline-flex h-9 shrink-0 items-center justify-center rounded-[6px] bg-[#1B4332] px-3 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#143326]"
                              >
                                Pin
                              </button>
                            </div>
                            {manualMapError && (
                              <p className="text-[11px] text-red-700">{manualMapError}</p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Address / Landmark Input (Optional once GPS pin is added) */}
                  <div>
                    <label
                      htmlFor="customer-address"
                      className="block text-xs font-medium text-[#52525B]"
                    >
                      {hasPinnedLocation
                        ? 'House / Flat No. (Optional)'
                        : 'House No., Street & Landmark *'}
                    </label>
                    <input
                      id="customer-address"
                      type="text"
                      value={addressNote}
                      onChange={(e) => {
                        setAddressNote(e.target.value);
                        if (errors.location) {
                          setErrors((prev) => ({ ...prev, location: undefined }));
                        }
                      }}
                      placeholder={
                        hasPinnedLocation
                          ? 'Optional: e.g., 2nd floor, near gate'
                          : 'e.g., H.No. 42, Near Shiv Mandir, Ganesh Colony'
                      }
                      className={`mt-1 h-10 w-full rounded-[6px] border bg-white px-3 text-sm text-[#18181B] placeholder:text-[#52525B]/70 focus:outline-none ${
                        errors.location
                          ? 'border-red-600 focus:border-red-600'
                          : 'border-[#E4E1DA] focus:border-[#1B4332]'
                      }`}
                    />
                    {errors.location && (
                      <p className="mt-1 text-xs text-red-700">{errors.location}</p>
                    )}
                  </div>
                </div>
              ) : (
                <p className="rounded-[6px] border border-[#BBF7D0] bg-[#DCFCE7]/60 px-3 py-2.5 text-xs font-medium text-[#15803D]">
                  Store Pickup: Collect your packed order directly from {STORE_CONFIG.storeName} counter. No delivery charge.
                </p>
              )}

              {/* Compact 1-Line Out-of-Stock Checkbox */}
              <label className="flex cursor-pointer items-center gap-2.5 rounded-[6px] border border-[#E4E1DA] bg-white px-3 py-2.5 text-xs font-medium text-[#18181B]">
                <input
                  type="checkbox"
                  checked={callIfUnavailable}
                  onChange={(e) => setCallIfUnavailable(e.target.checked)}
                  className="h-4 w-4 shrink-0 rounded-[4px] accent-[#1B4332]"
                />
                <span>Call me first if an item is out of stock</span>
              </label>

              {/* Post-submit WhatsApp link helper */}
              {submittedUrl && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[#BBF7D0] bg-[#DCFCE7]/70 px-3 py-2 text-xs text-[#15803D]">
                  <span className="font-semibold">Saved for 1-tap Reorder.</span>
                  <a
                    href={submittedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold underline underline-offset-2 hover:text-[#143326]"
                  >
                    <span>Open WhatsApp again</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </div>

            {/* Step 2 Sticky Footer */}
            <div className="shrink-0 border-t border-[#E4E1DA] bg-white px-4 py-3 sm:px-5">
              <button
                type="submit"
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[6px] bg-[#1B4332] px-4 py-2.5 text-sm font-bold text-white transition-colors duration-150 hover:bg-[#143326] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span className="tabular-nums">
                  Order on WhatsApp · {formatRupees(subtotal)}
                </span>
              </button>

              <div className="mt-2 flex justify-center">
                <button
                  type="button"
                  onClick={handleCopyBill}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52525B] underline-offset-2 transition-colors duration-150 hover:text-[#18181B] hover:underline"
                >
                  {copiedBill ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#15803D]" />
                      <span className="text-[#15803D]">Bill text copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy bill text instead</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}
