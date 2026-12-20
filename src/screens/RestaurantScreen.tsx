import { Clock, MapPin, Minus, Plus, Search, Star, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DietaryMark } from '../components/DietaryMark';
import { FoodImage } from '../components/FoodImage';
import type { CartItem, FoodItem, Restaurant } from '../types';
import { formatInr } from '../utils/format';

interface RestaurantScreenProps {
  restaurant: Restaurant;
  cartItems: CartItem[];
  onSelectFood: (food: FoodItem) => void;
  onQuickAdd: (food: FoodItem) => void;
  onUpdateSimpleQuantity: (foodId: string, delta: number) => void;
}

export function RestaurantScreen({
  restaurant,
  cartItems,
  onSelectFood,
  onQuickAdd,
  onUpdateSimpleQuantity,
}: RestaurantScreenProps) {
  const [menuQuery, setMenuQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(restaurant.menu.map((item) => item.category)));
    return ['All', ...unique];
  }, [restaurant.menu]);

  const filteredMenu = useMemo(() => {
    const q = menuQuery.trim().toLowerCase();
    return restaurant.menu.filter((item) => {
      if (activeCategory !== 'All' && item.category !== activeCategory) return false;
      if (q) {
        return (
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [restaurant.menu, activeCategory, menuQuery]);

  const getFoodQuantityInCart = (foodId: string) =>
    cartItems.filter((item) => item.food.id === foodId).reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="space-y-5 pb-28">
      {/* Restaurant Cover & Meta Card */}
      <div className="rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] overflow-hidden">
        <div className="relative h-48 sm:h-56 w-full bg-[#F4F5F9] dark:bg-[#181C26]">
          <FoodImage
            src={restaurant.coverImage}
            alt={restaurant.name}
            className={`w-full h-full ${!restaurant.isOpen ? 'grayscale opacity-75' : ''}`}
          />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 via-black/35 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 text-white flex items-end justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-display font-bold text-xl sm:text-2xl truncate">
                {restaurant.name}
              </h2>
              <p className="text-xs text-white/90 truncate mt-0.5">
                {restaurant.cuisines.join(' · ')}
              </p>
            </div>
            <span className="shrink-0 bg-[#0EA55B] text-white px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 tabular-nums">
              <Star className="w-3.5 h-3.5 fill-white" />
              {restaurant.rating.toFixed(1)}
            </span>
          </div>
        </div>

        <div className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B7280] dark:text-[#9EA6B8]">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 tabular-nums">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#7C4DFF]" />
              {restaurant.locality} ({restaurant.distanceKm.toFixed(1)} km)
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#7C4DFF]" />
              {restaurant.deliveryTimeLabel}
            </span>
            {restaurant.deliveryFee != null && (
              <>
                <span aria-hidden="true">·</span>
                <span>Delivery {formatInr(restaurant.deliveryFee)}</span>
              </>
            )}
          </div>

          <span
            className={`font-semibold ${
              restaurant.isOpen
                ? 'text-[#0EA55B]'
                : 'text-[#DC2626] dark:text-[#F87171]'
            }`}
          >
            {restaurant.isOpen ? 'Open for orders' : 'Currently closed'}
          </span>
        </div>
      </div>

      {/* Menu Search & Category Tabs */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={menuQuery}
            onChange={(e) => setMenuQuery(e.target.value)}
            placeholder={`Search in ${restaurant.name}...`}
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#F4F5F9] dark:bg-[#181C26] text-sm text-[#111827] dark:text-[#F3F4F8] placeholder:text-[#9CA3AF] outline-none border border-transparent focus:border-[#7C4DFF]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`h-8 px-3.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                activeCategory === cat
                  ? 'bg-[#7C4DFF] border-[#7C4DFF] text-white'
                  : 'bg-white dark:bg-[#141720] border-[#E8EAF0] dark:border-[#252A38] text-[#374151] dark:text-[#D1D5DB]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Items List */}
      <div className="space-y-3">
        {filteredMenu.length === 0 ? (
          <div className="rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] p-8 text-center">
            <p className="text-sm text-[#6B7280] dark:text-[#9EA6B8]">
              No dishes match your menu search.
            </p>
          </div>
        ) : (
          filteredMenu.map((food) => {
            const qty = getFoodQuantityInCart(food.id);
            const hasCustomizations = Boolean(food.customizationGroups?.length);
            const canOrder = restaurant.isOpen && food.available;

            return (
              <div
                key={food.id}
                className="flex items-start gap-3.5 p-4 rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720]"
              >
                <button
                  type="button"
                  onClick={() => onSelectFood(food)}
                  className="flex-1 min-w-0 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <DietaryMark type={food.dietary} />
                    {food.rating != null && (
                      <span className="text-xs font-medium text-[#6B7280] dark:text-[#9EA6B8] tabular-nums">
                        ★ {food.rating.toFixed(1)}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display font-bold text-[15px] text-[#111827] dark:text-[#F3F4F8] mt-1.5">
                    {food.name}
                  </h3>
                  <div className="mt-1 flex items-center gap-2 tabular-nums">
                    <span className="font-display font-bold text-sm text-[#111827] dark:text-[#F3F4F8]">
                      {formatInr(food.price)}
                    </span>
                    {food.originalPrice && (
                      <span className="text-xs text-[#9CA3AF] line-through">
                        {formatInr(food.originalPrice)}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] mt-1.5 line-clamp-2 leading-relaxed">
                    {food.description}
                  </p>
                  {hasCustomizations && food.available && (
                    <p className="text-[11px] font-medium text-[#7C4DFF] dark:text-[#B399FF] mt-1.5">
                      Customisable
                    </p>
                  )}
                </button>

                <div className="flex flex-col items-center gap-2 shrink-0 w-24">
                  <button
                    type="button"
                    onClick={() => onSelectFood(food)}
                    className="w-24 h-20 rounded-xl overflow-hidden cursor-pointer"
                  >
                    <FoodImage
                      src={food.image}
                      alt={food.name}
                      className={`w-full h-full ${!food.available ? 'grayscale opacity-60' : ''}`}
                    />
                  </button>

                  {!food.available ? (
                    <span className="w-full h-9 rounded-xl bg-[#F4F5F9] dark:bg-[#181C26] text-[#9CA3AF] text-[11px] font-semibold flex items-center justify-center">
                      Unavailable
                    </span>
                  ) : !restaurant.isOpen ? (
                    <span className="w-full h-9 rounded-xl bg-[#F4F5F9] dark:bg-[#181C26] text-[#9CA3AF] text-[11px] font-semibold flex items-center justify-center">
                      Closed
                    </span>
                  ) : qty > 0 && !hasCustomizations ? (
                    <div className="w-full h-9 rounded-xl bg-[#0EA55B] text-white flex items-center justify-between px-1.5">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${food.name}`}
                        onClick={() => onUpdateSimpleQuantity(food.id, -1)}
                        className="w-7 h-7 flex items-center justify-center cursor-pointer"
                      >
                        {qty === 1 ? (
                          <Trash2 className="w-3.5 h-3.5" />
                        ) : (
                          <Minus className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <span className="font-display font-bold text-xs tabular-nums">{qty}</span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${food.name}`}
                        onClick={() => onUpdateSimpleQuantity(food.id, 1)}
                        className="w-7 h-7 flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!canOrder}
                      onClick={() => (hasCustomizations ? onSelectFood(food) : onQuickAdd(food))}
                      className="w-full h-9 rounded-xl bg-[#E8F8F0] dark:bg-[#132E22] text-[#0EA55B] font-display font-bold text-xs hover:bg-[#D5F3E3] dark:hover:bg-[#193D2D] transition-colors cursor-pointer"
                    >
                      {qty > 0 ? `Add (${qty})` : 'Add'}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
