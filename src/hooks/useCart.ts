import { useCallback, useEffect, useMemo, useState } from 'react';
import { STORE_CONFIG } from '../config/store';
import { CATALOG_BY_ID } from '../data/catalog';
import type {
  CartLine,
  CartRecord,
  ComboEntry,
  SavedOrderSnapshot,
} from '../types/grocery';

const CART_STORAGE_KEY = 'foodland_grocer_cart_v1';
const LAST_ORDER_STORAGE_KEY = 'foodland_grocer_last_order_v1';

function sanitizeCartRecord(raw: unknown): CartRecord {
  if (!raw || typeof raw !== 'object') return {};
  const result: CartRecord = {};
  for (const [id, qty] of Object.entries(raw as Record<string, unknown>)) {
    const item = CATALOG_BY_ID[id];
    const parsed = typeof qty === 'number' ? Math.floor(qty) : 0;
    if (item && item.inStock && parsed > 0) {
      result[id] = Math.min(parsed, 99);
    }
  }
  return result;
}

function readInitialCart(): CartRecord {
  try {
    const stored = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!stored) return {};
    return sanitizeCartRecord(JSON.parse(stored));
  } catch {
    return {};
  }
}

function readInitialLastOrder(): SavedOrderSnapshot | null {
  try {
    const stored = window.localStorage.getItem(LAST_ORDER_STORAGE_KEY);
    if (!stored) return null;
    const parsed = JSON.parse(stored) as Partial<SavedOrderSnapshot>;
    const validItems = sanitizeCartRecord(parsed.items);
    const entries = Object.entries(validItems);
    if (entries.length === 0) return null;

    let itemCount = 0;
    let subtotal = 0;
    for (const [id, qty] of entries) {
      const item = CATALOG_BY_ID[id];
      if (!item) continue;
      itemCount += qty;
      subtotal += item.price * qty;
    }

    if (itemCount === 0) return null;

    return {
      items: validItems,
      itemCount,
      subtotal,
      savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function useCart() {
  const [cart, setCart] = useState<CartRecord>(readInitialCart);
  const [lastOrder, setLastOrder] = useState<SavedOrderSnapshot | null>(readInitialLastOrder);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [cart]);

  const increment = useCallback((itemId: string) => {
    const item = CATALOG_BY_ID[itemId];
    if (!item || !item.inStock) return;
    setCart((prev) => ({
      ...prev,
      [itemId]: Math.min((prev[itemId] ?? 0) + 1, 99),
    }));
  }, []);

  const decrement = useCallback((itemId: string) => {
    setCart((prev) => {
      const current = prev[itemId] ?? 0;
      if (current <= 1) {
        const next = { ...prev };
        delete next[itemId];
        return next;
      }
      return {
        ...prev,
        [itemId]: current - 1,
      };
    });
  }, []);

  const addCombo = useCallback((entries: ComboEntry[]) => {
    setCart((prev) => {
      const next = { ...prev };
      for (const entry of entries) {
        const item = CATALOG_BY_ID[entry.itemId];
        if (!item || !item.inStock || entry.qty <= 0) continue;
        next[entry.itemId] = Math.min((next[entry.itemId] ?? 0) + entry.qty, 99);
      }
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart({});
  }, []);

  const cartLines = useMemo<CartLine[]>(() => {
    const lines: CartLine[] = [];
    for (const [id, qty] of Object.entries(cart)) {
      const item = CATALOG_BY_ID[id];
      if (!item || qty <= 0) continue;
      const lineTotal = item.price * qty;
      const lineMrp = item.mrp * qty;
      lines.push({
        item,
        qty,
        lineTotal,
        lineMrp,
        lineSavings: Math.max(0, lineMrp - lineTotal),
      });
    }
    return lines;
  }, [cart]);

  const totals = useMemo(() => {
    let totalItems = 0;
    let subtotal = 0;
    let totalMrp = 0;
    let totalSavings = 0;

    for (const line of cartLines) {
      totalItems += line.qty;
      subtotal += line.lineTotal;
      totalMrp += line.lineMrp;
      totalSavings += line.lineSavings;
    }

    const amountToFreeDelivery = Math.max(
      0,
      STORE_CONFIG.freeDeliveryThreshold - subtotal
    );

    return {
      totalItems,
      subtotal,
      totalMrp,
      totalSavings,
      amountToFreeDelivery,
      isFreeDeliveryUnlocked: subtotal >= STORE_CONFIG.freeDeliveryThreshold,
    };
  }, [cartLines]);

  const saveCurrentAsLastOrder = useCallback(() => {
    if (totals.totalItems <= 0) return;
    const snapshot: SavedOrderSnapshot = {
      items: { ...cart },
      itemCount: totals.totalItems,
      subtotal: totals.subtotal,
      savedAt: new Date().toISOString(),
    };
    setLastOrder(snapshot);
    try {
      window.localStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Ignore storage errors
    }
  }, [cart, totals.subtotal, totals.totalItems]);

  const restoreLastOrder = useCallback(() => {
    if (!lastOrder) return 0;
    const valid = sanitizeCartRecord(lastOrder.items);
    const count = Object.values(valid).reduce((sum, q) => sum + q, 0);
    if (count > 0) {
      setCart(valid);
    }
    return count;
  }, [lastOrder]);

  return {
    cart,
    cartLines,
    lastOrder,
    ...totals,
    increment,
    decrement,
    addCombo,
    clearCart,
    saveCurrentAsLastOrder,
    restoreLastOrder,
  };
}
