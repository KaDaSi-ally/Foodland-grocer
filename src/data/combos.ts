import type { RationCombo } from '../types/grocery';
import { CATALOG_BY_ID } from './catalog';

export const RATION_COMBOS: RationCombo[] = [
  {
    id: 'combo-small-family',
    title: 'Small Family Monthly Pack',
    subtitle: '5 kg Atta, 1 kg Arhar Dal, 1 L Mustard Oil, 1 kg Sugar, Salt & 500 g Tea',
    tag: '6 Essentials',
    items: [
      { itemId: 'arg-02', qty: 1 }, // Aashirvaad Atta 5 kg
      { itemId: 'dp-01', qty: 1 },  // Tata Sampann Arhar Dal 1 kg
      { itemId: 'cog-01', qty: 1 }, // Fortune Mustard Oil 1 L
      { itemId: 'tcs-01', qty: 1 }, // Uttam Sugar 1 kg
      { itemId: 'ssm-01', qty: 1 }, // Tata Salt 1 kg
      { itemId: 'tcs-04', qty: 1 }, // Tata Tea Premium 500 g
    ],
  },
  {
    id: 'combo-big-family',
    title: 'Big Family Atta-Rice-Oil Pack',
    subtitle: '10 kg Atta, 5 kg Basmati Rice, 5 L Mustard Oil, 1 kg Arhar Dal & 1 L Amul Ghee',
    tag: 'Monthly Ration',
    items: [
      { itemId: 'arg-01', qty: 1 }, // Aashirvaad Atta 10 kg
      { itemId: 'arg-08', qty: 1 }, // Daawat Rozana Basmati 5 kg
      { itemId: 'cog-02', qty: 1 }, // Fortune Mustard Oil 5 L
      { itemId: 'dp-01', qty: 1 },  // Tata Sampann Arhar Dal 1 kg
      { itemId: 'cog-10', qty: 1 }, // Amul Pure Desi Ghee 1 L
    ],
  },
  {
    id: 'combo-morning-breakfast',
    title: 'Morning Tea & Breakfast Pack',
    subtitle: 'Amul Taaza Milk, Harvest Bread, Amul Butter, Tata Tea, Sugar & Marie Biscuits',
    tag: 'Daily Morning',
    items: [
      { itemId: 'dbb-01', qty: 1 }, // Amul Taaza Milk 1 L
      { itemId: 'dbb-08', qty: 1 }, // Harvest Gold White Bread 400 g
      { itemId: 'dbb-03', qty: 1 }, // Amul Butter 100 g
      { itemId: 'tcs-04', qty: 1 }, // Tata Tea Premium 500 g
      { itemId: 'tcs-01', qty: 1 }, // Uttam Sugar 1 kg
      { itemId: 'bns-02', qty: 1 }, // Britannia Marie Gold 250 g
    ],
  },
];

export interface ComboSummary {
  combo: RationCombo;
  mrpTotal: number;
  priceTotal: number;
  savingsTotal: number;
  totalUnits: number;
}

export function getComboSummaries(): ComboSummary[] {
  return RATION_COMBOS.map((combo) => {
    let mrpTotal = 0;
    let priceTotal = 0;
    let totalUnits = 0;

    for (const entry of combo.items) {
      const item = CATALOG_BY_ID[entry.itemId];
      if (!item) continue;
      mrpTotal += item.mrp * entry.qty;
      priceTotal += item.price * entry.qty;
      totalUnits += entry.qty;
    }

    return {
      combo,
      mrpTotal,
      priceTotal,
      savingsTotal: Math.max(0, mrpTotal - priceTotal),
      totalUnits,
    };
  });
}
