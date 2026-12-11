import { STORE_CONFIG } from '../config/store';
import type { CartLine, CheckoutFormData } from '../types/grocery';

export interface OrderDetails {
  lines: CartLine[];
  subtotal: number;
  totalSavings: number;
  totalItems: number;
  form: CheckoutFormData;
}

export function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function buildWhatsAppOrderMessage(params: OrderDetails): string {
  const { lines, subtotal, totalSavings, totalItems, form } = params;
  const isPickup = form.fulfillmentMode === 'pickup';
  const freeDeliveryReached = subtotal >= STORE_CONFIG.freeDeliveryThreshold;

  const orderTypeLabel = isPickup ? 'Store Pickup' : 'Home Delivery';

  let deliveryNote: string;
  if (isPickup) {
    deliveryNote = 'Store Pickup (No delivery charge)';
  } else if (freeDeliveryReached) {
    deliveryNote = `Free Home Delivery (Order above ₹${STORE_CONFIG.freeDeliveryThreshold})`;
  } else {
    deliveryNote = `Below ₹${STORE_CONFIG.freeDeliveryThreshold} (Standard local delivery charge may apply)`;
  }

  const substitutionLabel =
    form.outOfStockPref === 'call'
      ? 'Call me first if any item is out of stock'
      : 'Send best similar brand if unavailable';

  const messageLines: string[] = [
    `*New Order | ${STORE_CONFIG.storeName}*`,
    `${STORE_CONFIG.city}`,
    '',
    `*Order Items (${totalItems} ${totalItems === 1 ? 'pack' : 'packs'}):*`,
  ];

  lines.forEach((line, index) => {
    messageLines.push(
      `${index + 1}. ${line.item.brand} ${line.item.name} (${line.item.packSize}) x ${line.qty} = ${formatRupees(line.lineTotal)}`
    );
  });

  if (form.extraItemsNote.trim()) {
    messageLines.push('');
    messageLines.push('*Extra / Unlisted Items:*');
    messageLines.push(form.extraItemsNote.trim());
  }

  messageLines.push('');
  messageLines.push(`*Estimated Total:* ${formatRupees(subtotal)}`);
  if (totalSavings > 0) {
    messageLines.push(`*Total Savings vs MRP:* ${formatRupees(totalSavings)}`);
  }
  messageLines.push(`*Order Type:* ${orderTypeLabel}`);
  messageLines.push(`*Delivery Status:* ${deliveryNote}`);
  messageLines.push(`*If Item Unavailable:* ${substitutionLabel}`);
  messageLines.push('');
  messageLines.push('*Customer Details:*');
  messageLines.push(`Name: ${form.customerName.trim()}`);

  if (!isPickup) {
    if (form.addressNote.trim()) {
      messageLines.push(`*Address / Landmark:* ${form.addressNote.trim()}`);
    }
    if (form.locationUrl?.trim()) {
      messageLines.push(`*Google Maps Pin:* ${form.locationUrl.trim()}`);
    }
  }

  messageLines.push('');
  messageLines.push('Please confirm availability and final bill. Thank you!');

  return messageLines.join('\n');
}

export function buildWhatsAppUrl(message: string): string {
  const cleanPhone = STORE_CONFIG.whatsappNumber.replace(/\D/g, '');
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
