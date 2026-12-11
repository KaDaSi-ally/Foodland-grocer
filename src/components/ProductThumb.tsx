import { useState } from 'react';
import {
  Coffee,
  Cookie,
  CupSoda,
  Droplets,
  Flame,
  Milk,
  ShieldPlus,
  SprayCan,
  Sprout,
  Wheat,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { CategoryId, GroceryItem } from '../types/grocery';

interface CategoryTileStyle {
  bg: string;
  border: string;
  iconColor: string;
  stripBg: string;
  stripText: string;
  Icon: LucideIcon;
}

const CATEGORY_TILE_STYLES: Record<CategoryId, CategoryTileStyle> = {
  'atta-rice-grains': {
    bg: 'bg-[#FBF6EA]',
    border: 'border-[#E9DCB8]',
    iconColor: 'text-[#8C6218]',
    stripBg: 'bg-[#F3E7C6]',
    stripText: 'text-[#5F410D]',
    Icon: Wheat,
  },
  'dal-pulses': {
    bg: 'bg-[#FCF4EC]',
    border: 'border-[#EED4BC]',
    iconColor: 'text-[#9A4E16]',
    stripBg: 'bg-[#F6E2CE]',
    stripText: 'text-[#6A350E]',
    Icon: Sprout,
  },
  'cooking-oil-ghee': {
    bg: 'bg-[#FDF9E7]',
    border: 'border-[#EAE0AE]',
    iconColor: 'text-[#8A6D0B]',
    stripBg: 'bg-[#F5EBC0]',
    stripText: 'text-[#5C4806]',
    Icon: Droplets,
  },
  'spices-salt-masala': {
    bg: 'bg-[#FDF2F0]',
    border: 'border-[#EED0CA]',
    iconColor: 'text-[#9F3326]',
    stripBg: 'bg-[#F7DDD7]',
    stripText: 'text-[#6F2017]',
    Icon: Flame,
  },
  'dairy-bread-breakfast': {
    bg: 'bg-[#F0F7FC]',
    border: 'border-[#CBE0F0]',
    iconColor: 'text-[#1F5E8C]',
    stripBg: 'bg-[#DCECF8]',
    stripText: 'text-[#154162]',
    Icon: Milk,
  },
  'tea-coffee-sugar': {
    bg: 'bg-[#F7F3EE]',
    border: 'border-[#DFD4C7]',
    iconColor: 'text-[#6B4A2D]',
    stripBg: 'bg-[#EAE0D5]',
    stripText: 'text-[#4B331E]',
    Icon: Coffee,
  },
  'biscuits-noodles-snacks': {
    bg: 'bg-[#FEF6ED]',
    border: 'border-[#F1D8BE]',
    iconColor: 'text-[#A05212]',
    stripBg: 'bg-[#F9E6D0]',
    stripText: 'text-[#6C360A]',
    Icon: Cookie,
  },
  'beverages-cold-drinks': {
    bg: 'bg-[#EFF9F8]',
    border: 'border-[#C6E4E1]',
    iconColor: 'text-[#166B66]',
    stripBg: 'bg-[#D9F0ED]',
    stripText: 'text-[#0E4B47]',
    Icon: CupSoda,
  },
  'personal-care-hygiene': {
    bg: 'bg-[#F1F8F3]',
    border: 'border-[#CBE3D2]',
    iconColor: 'text-[#1F6A3F]',
    stripBg: 'bg-[#DDEEE2]',
    stripText: 'text-[#15492B]',
    Icon: ShieldPlus,
  },
  'cleaning-household': {
    bg: 'bg-[#F3F5FA]',
    border: 'border-[#D1D9EA]',
    iconColor: 'text-[#364F84]',
    stripBg: 'bg-[#E1E7F4]',
    stripText: 'text-[#24365C]',
    Icon: SprayCan,
  },
};

interface ProductThumbProps {
  item: GroceryItem;
}

export function ProductThumb({ item }: ProductThumbProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const style = CATEGORY_TILE_STYLES[item.category];
  const Icon = style.Icon;

  if (item.imageUrl && !imageFailed) {
    return (
      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[6px] border border-[#E4E1DA] bg-white">
        <img
          src={item.imageUrl}
          alt={`${item.brand} ${item.name} ${item.packSize}`}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-contain p-1"
        />
        <span className="tabular-nums absolute inset-x-0 bottom-0 truncate bg-[#18181B]/80 px-1 py-0.5 text-center text-[10px] font-medium leading-none text-white">
          {item.packSize}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`flex h-14 w-14 shrink-0 flex-col overflow-hidden rounded-[6px] border ${style.bg} ${style.border}`}
      aria-hidden="true"
    >
      <div className="flex flex-1 items-center justify-center">
        <Icon className={`h-5 w-5 ${style.iconColor}`} strokeWidth={1.85} />
      </div>
      <div
        className={`tabular-nums truncate px-1 py-[3px] text-center text-[10px] font-semibold leading-none tracking-tight ${style.stripBg} ${style.stripText}`}
      >
        {item.packSize}
      </div>
    </div>
  );
}
