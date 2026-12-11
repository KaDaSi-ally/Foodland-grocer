import { memo } from 'react';
import { Minus, Plus } from 'lucide-react';
import type { GroceryItem } from '../types/grocery';
import { formatRupees } from '../utils/whatsapp';
import { ProductThumb } from './ProductThumb';

interface ProductRowProps {
  item: GroceryItem;
  qty: number;
  onIncrement: (itemId: string) => void;
  onDecrement: (itemId: string) => void;
}

export const ProductRow = memo(function ProductRow({
  item,
  qty,
  onIncrement,
  onDecrement,
}: ProductRowProps) {
  const savings = Math.max(0, item.mrp - item.price);

  return (
    <div
      className={`flex items-center gap-3 bg-white px-3.5 py-3 transition-colors duration-150 sm:px-4 ${
        !item.inStock ? 'opacity-65' : ''
      }`}
    >
      <ProductThumb item={item} />

      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-[#52525B]">
          {item.brand}
          <span aria-hidden="true" className="mx-1.5 text-[#E4E1DA]">
            ·
          </span>
          <span className="tabular-nums">{item.packSize}</span>
        </p>

        <h3 className="mt-0.5 line-clamp-2 text-[14px] font-semibold leading-snug text-[#18181B] sm:text-[15px]">
          {item.name}
        </h3>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="tabular-nums text-[15px] font-bold text-[#18181B]">
            {formatRupees(item.price)}
          </span>
          {item.mrp > item.price && (
            <span className="tabular-nums text-xs text-[#52525B] line-through">
              {formatRupees(item.mrp)}
            </span>
          )}
          {savings > 0 && item.inStock && (
            <span className="tabular-nums rounded-[4px] bg-[#DCFCE7] px-1.5 py-0.5 text-[11px] font-semibold leading-none text-[#15803D]">
              Save {formatRupees(savings)}
            </span>
          )}
        </div>
      </div>

      <div className="shrink-0">
        {!item.inStock ? (
          <span className="inline-flex min-h-[38px] items-center justify-center rounded-[6px] border border-[#E4E1DA] bg-[#FAF9F6] px-2.5 text-xs font-medium text-[#52525B]">
            Out of Stock
          </span>
        ) : qty === 0 ? (
          <button
            type="button"
            onClick={() => onIncrement(item.id)}
            aria-label={`Add ${item.brand} ${item.name} ${item.packSize}`}
            className="inline-flex min-h-[40px] min-w-[82px] items-center justify-center gap-1 rounded-[6px] border border-[#1B4332] bg-white px-3 text-xs font-semibold text-[#1B4332] transition-colors duration-150 hover:bg-[#1B4332] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        ) : (
          <div
            className="inline-flex min-h-[40px] min-w-[96px] items-center justify-between rounded-[6px] bg-[#1B4332] text-white"
            role="group"
            aria-label={`Quantity for ${item.brand} ${item.name}`}
          >
            <button
              type="button"
              onClick={() => onDecrement(item.id)}
              aria-label={`Decrease quantity of ${item.brand} ${item.name}`}
              className="flex h-10 w-9 items-center justify-center rounded-l-[6px] transition-colors duration-150 hover:bg-[#143326] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="tabular-nums min-w-[20px] text-center text-xs font-bold">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => onIncrement(item.id)}
              aria-label={`Increase quantity of ${item.brand} ${item.name}`}
              className="flex h-10 w-9 items-center justify-center rounded-r-[6px] transition-colors duration-150 hover:bg-[#143326] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
});
