import { useState } from 'react';
import { Check, PackagePlus } from 'lucide-react';
import { getComboSummaries } from '../data/combos';
import type { ComboEntry } from '../types/grocery';
import { formatRupees } from '../utils/whatsapp';

interface ComboStripProps {
  onAddCombo: (entries: ComboEntry[]) => void;
}

const COMBO_SUMMARIES = getComboSummaries();

export function ComboStrip({ onAddCombo }: ComboStripProps) {
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const handleAdd = (comboId: string, entries: ComboEntry[]) => {
    onAddCombo(entries);
    setRecentlyAddedId(comboId);
    window.setTimeout(() => {
      setRecentlyAddedId((current) => (current === comboId ? null : current));
    }, 1500);
  };

  return (
    <section aria-labelledby="monthly-combos-heading" className="mx-auto max-w-6xl px-4 pt-5 pb-3 sm:px-6">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <div>
          <h2
            id="monthly-combos-heading"
            className="text-base font-bold tracking-tight text-[#18181B] sm:text-lg"
          >
            Monthly Ration Combos
          </h2>
          <p className="text-xs text-[#52525B]">
            Ready-made family packs added in one tap
          </p>
        </div>
        <span className="text-xs font-medium text-[#52525B] lg:hidden">
          Swipe for more
        </span>
      </div>

      <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 no-scrollbar sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0">
        {COMBO_SUMMARIES.map(({ combo, mrpTotal, priceTotal, savingsTotal, totalUnits }) => {
          const isAdded = recentlyAddedId === combo.id;

          return (
            <article
              key={combo.id}
              className="flex w-[288px] shrink-0 snap-start flex-col justify-between rounded-[8px] border border-[#E4E1DA] bg-white p-4 lg:w-auto"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#52525B]">
                  <span className="font-medium text-[#1B4332]">{combo.tag}</span>
                  <span className="tabular-nums">{totalUnits} items</span>
                </div>

                <h3 className="mt-1 text-[15px] font-semibold leading-snug text-[#18181B]">
                  {combo.title}
                </h3>

                <p className="mt-1.5 text-xs leading-relaxed text-[#52525B]">
                  {combo.subtitle}
                </p>
              </div>

              <div className="mt-4 flex items-end justify-between gap-3 border-t border-[#E4E1DA] pt-3">
                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="tabular-nums text-base font-bold text-[#18181B]">
                      {formatRupees(priceTotal)}
                    </span>
                    <span className="tabular-nums text-xs text-[#52525B] line-through">
                      {formatRupees(mrpTotal)}
                    </span>
                  </div>
                  <span className="tabular-nums mt-1 inline-block rounded-[4px] bg-[#DCFCE7] px-1.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                    Save {formatRupees(savingsTotal)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleAdd(combo.id, combo.items)}
                  className={`inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[6px] px-3.5 py-2 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] ${
                    isAdded
                      ? 'bg-[#DCFCE7] text-[#15803D]'
                      : 'bg-[#1B4332] text-white hover:bg-[#143326]'
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Added</span>
                    </>
                  ) : (
                    <>
                      <PackagePlus className="h-3.5 w-3.5" />
                      <span>Add Full Pack</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
