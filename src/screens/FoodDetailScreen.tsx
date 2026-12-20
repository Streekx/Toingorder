import { AlertCircle, Check, Minus, Plus, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DietaryMark } from '../components/DietaryMark';
import { FoodImage } from '../components/FoodImage';
import type { FoodItem } from '../types';
import { computeFoodOptions, getDefaultOptions } from '../utils/billing';
import { formatInr } from '../utils/format';

interface FoodDetailScreenProps {
  food: FoodItem;
  restaurantIsOpen: boolean;
  onAddToCart: (food: FoodItem, quantity: number, selectedOptions: Record<string, string[]>) => void;
}

export function FoodDetailScreen({
  food,
  restaurantIsOpen,
  onAddToCart,
}: FoodDetailScreenProps) {
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string[]>>(() =>
    getDefaultOptions(food)
  );
  const [quantity, setQuantity] = useState(1);

  const { unitPrice } = useMemo(
    () => computeFoodOptions(food, selectedOptions),
    [food, selectedOptions]
  );

  const canAdd = food.available && restaurantIsOpen;

  const toggleChoice = (groupId: string, choiceId: string, maxSelect: number, required: boolean) => {
    setSelectedOptions((prev) => {
      const current = prev[groupId] ?? [];
      if (maxSelect === 1) {
        if (required) return { ...prev, [groupId]: [choiceId] };
        return {
          ...prev,
          [groupId]: current.includes(choiceId) ? [] : [choiceId],
        };
      }
      if (current.includes(choiceId)) {
        return { ...prev, [groupId]: current.filter((id) => id !== choiceId) };
      }
      if (current.length >= maxSelect) {
        return prev;
      }
      return { ...prev, [groupId]: [...current, choiceId] };
    });
  };

  return (
    <div className="space-y-5 pb-32 max-w-2xl mx-auto">
      <div className="rounded-2xl overflow-hidden border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720]">
        <div className="aspect-[4/3] w-full bg-[#F4F5F9] dark:bg-[#181C26]">
          <FoodImage
            src={food.image}
            alt={food.name}
            className={`w-full h-full ${!food.available ? 'grayscale opacity-70' : ''}`}
          />
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <DietaryMark type={food.dietary} />
              <span className="text-xs font-medium text-[#6B7280] dark:text-[#9EA6B8]">
                {food.restaurantName}
              </span>
            </div>
            {food.rating != null && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#111827] dark:text-[#F3F4F8] tabular-nums">
                <Star className="w-3.5 h-3.5 fill-[#0EA55B] text-[#0EA55B]" />
                {food.rating.toFixed(1)}
                {food.ratingCount ? ` (${food.ratingCount})` : ''}
              </span>
            )}
          </div>

          <h2 className="font-display font-bold text-xl text-[#111827] dark:text-[#F3F4F8] mt-2">
            {food.name}
          </h2>

          <div className="mt-1.5 flex items-center gap-2 tabular-nums">
            <span className="font-display font-bold text-lg text-[#111827] dark:text-[#F3F4F8]">
              {formatInr(food.price)}
            </span>
            {food.originalPrice && (
              <span className="text-sm text-[#9CA3AF] line-through">
                {formatInr(food.originalPrice)}
              </span>
            )}
          </div>

          <p className="mt-3 text-sm text-[#6B7280] dark:text-[#9EA6B8] leading-relaxed">
            {food.description}
          </p>

          {(!food.available || !restaurantIsOpen) && (
            <div className="mt-4 p-3 rounded-xl bg-[#FEF2F2] dark:bg-[#2C1616] border border-[#FECACA] dark:border-[#5C2626] flex items-center gap-2.5 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                {!food.available
                  ? 'This item is currently unavailable at the restaurant.'
                  : 'This restaurant is currently closed and not accepting orders.'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Customization Groups */}
      {food.customizationGroups?.map((group) => {
        const chosen = selectedOptions[group.id] ?? [];
        return (
          <section
            key={group.id}
            className="rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-sm text-[#111827] dark:text-[#F3F4F8]">
                {group.title}
              </h3>
              <span className="text-[11px] font-medium text-[#6B7280] dark:text-[#9EA6B8]">
                {group.required
                  ? 'Required'
                  : group.maxSelect > 1
                    ? `Select up to ${group.maxSelect}`
                    : 'Optional'}
              </span>
            </div>

            <div className="divide-y divide-[#F0F1F5] dark:divide-[#202430]">
              {group.choices.map((choice) => {
                const isSelected = chosen.includes(choice.id);
                return (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() =>
                      toggleChoice(group.id, choice.id, group.maxSelect, group.required)
                    }
                    className="w-full py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-5 h-5 flex items-center justify-center shrink-0 border transition-colors ${
                          group.maxSelect === 1 ? 'rounded-full' : 'rounded-md'
                        } ${
                          isSelected
                            ? 'bg-[#7C4DFF] border-[#7C4DFF] text-white'
                            : 'border-[#D1D5DB] dark:border-[#4B5563]'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3" strokeWidth={3} />}
                      </span>
                      <span className="text-sm text-[#111827] dark:text-[#F3F4F8] truncate">
                        {choice.label}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-[#6B7280] dark:text-[#9EA6B8] tabular-nums shrink-0">
                      {choice.priceDelta > 0 ? `+${formatInr(choice.priceDelta)}` : 'Included'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}

      {/* Sticky Add-to-Cart Bar */}
      <div className="fixed bottom-[64px] left-0 right-0 z-30 p-4 bg-white/95 dark:bg-[#0F1117]/95 backdrop-blur-md border-t border-[#E8EAF0] dark:border-[#252A38]">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <div className="h-12 px-2 rounded-xl border border-[#E8EAF0] dark:border-[#252A38] bg-[#F4F5F9] dark:bg-[#181C26] flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={!canAdd || quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#111827] dark:text-[#F3F4F8] disabled:opacity-40 cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-6 text-center font-display font-bold text-sm tabular-nums text-[#111827] dark:text-[#F3F4F8]">
              {quantity}
            </span>
            <button
              type="button"
              disabled={!canAdd}
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Increase quantity"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#111827] dark:text-[#F3F4F8] disabled:opacity-40 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={!canAdd}
            onClick={() => onAddToCart(food, quantity, selectedOptions)}
            className="flex-1 h-12 rounded-xl bg-[#0EA55B] hover:bg-[#0B8F4E] disabled:bg-[#9CA3AF] disabled:cursor-not-allowed text-white font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer tabular-nums"
          >
            {canAdd
              ? `Add Item · ${formatInr(unitPrice * quantity)}`
              : !food.available
                ? 'Currently Unavailable'
                : 'Restaurant Closed'}
          </button>
        </div>
      </div>
    </div>
  );
}
