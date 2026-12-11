export interface StoreConfig {
  storeName: string;
  tagline: string;
  city: string;
  primaryAreas: string[];
  whatsappNumber: string;
  displayPhone: string;
  telHref: string;
  storeTimings: string;
  freeDeliveryThreshold: number;
  isDemoPreview: boolean;
  demoNoticeText: string;
}

export const STORE_CONFIG: StoreConfig = {
  storeName: 'Foodland Grocer',
  tagline: 'Daily Groceries & Monthly Ration',
  city: 'Chandausi, Uttar Pradesh',
  primaryAreas: ['Ganesh Colony', 'Guldehra Road'],
  // SWAP LIVE WHATSAPP NUMBER HERE (country code + 10-digit mobile number, no "+" or spaces)
  whatsappNumber: '919999999999',
  displayPhone: '+91 99999 99999',
  telHref: 'tel:+919999999999',
  storeTimings: 'Open Daily: 8:00 AM to 9:30 PM',
  freeDeliveryThreshold: 300,
  isDemoPreview: true,
  demoNoticeText:
    'Preview Demo: Sample rates shown. Final items and daily rates will match Foodland Grocer.',
};
