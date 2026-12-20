import {
  ChevronDown,
  ChevronRight,
  Clock,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Star,
  Store,
  TicketPercent,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { DietaryMark } from '../components/DietaryMark';
import { EmptyState } from '../components/EmptyState';
import { FoodImage } from '../components/FoodImage';
import type { Address, CouponOffer, FoodItem, Restaurant } from '../types';
import { formatInr } from '../utils/format';

interface HomeScreenProps {
  selectedAddress: Address | null;
  onOpenAddresses: () => void;
  onOpenSearch: (initialQuery?: string) => void;
  restaurants: Restaurant[];
  coupons: CouponOffer[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  recentlyViewed: Restaurant[];
  recommendedItems: FoodItem[];
  onSelectRestaurant: (restaurant: Restaurant) => void;
  onSelectFood: (food: FoodItem) => void;
  onQuickAddFood: (food: FoodItem) => void;
  onOpenOffers: () => void;
  onOpenCart: () => void;
}

export function HomeScreen({
  selectedAddress,
  onOpenAddresses,
  onOpenSearch,
  restaurants,
  coupons,
  loading,
  error,
  onRefresh,
  recentlyViewed,
  recommendedItems,
  onSelectRestaurant,
  onSelectFood,
  onQuickAddFood,
  onOpenOffers,
  onOpenCart,
}: HomeScreenProps) {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = useMemo(() => {
    const found = new Set<string>();
    for (const r of restaurants) {
      for (const c of r.cuisines) found.add(c);
    }
    return ['all', ...Array.from(found)];
  }, [restaurants]);

  const filteredRestaurants =
    selectedCategory === 'all'
      ? restaurants
      : restaurants.filter(
          (r) =>
            r.cuisines.some((c) => c === selectedCategory) ||
            r.menu.some((m) => m.category === selectedCategory)
        );

  return (
    <div className="space-y-6 pb-28">
      {/* Location & Search Block */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
        <button
          type="button"
          onClick={onOpenAddresses}
          className="lg:col-span-5 flex items-center gap-3 p-3.5 rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] hover:border-[#D4C7FF] dark:hover:border-[#4D3E85] transition-colors text-left cursor-pointer"
        >
          <span className="w-10 h-10 rounded-xl bg-[#F2EDFF] dark:bg-[#271F45] text-[#7C4DFF] dark:text-[#B399FF] flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold tracking-wide text-[#6B7280] dark:text-[#9EA6B8] uppercase">
              Deliver to
            </p>
            <p className="font-display font-bold text-sm text-[#111827] dark:text-[#F3F4F8] truncate">
              {selectedAddress ? selectedAddress.label : 'Select delivery address'}
            </p>
            <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] truncate">
              {selectedAddress
                ? `${selectedAddress.line1}, ${selectedAddress.city}`
                : 'Add or pick a saved address to order'}
            </p>
          </div>
          <ChevronDown className="w-4 h-4 text-[#7C4DFF] shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onOpenSearch('')}
          className="lg:col-span-7 flex items-center gap-3 px-4 h-[68px] lg:h-auto rounded-2xl bg-[#F4F5F9] dark:bg-[#181C26] text-[#6B7280] dark:text-[#9EA6B8] hover:bg-[#ECEEF5] dark:hover:bg-[#1E2330] transition-colors text-left cursor-pointer"
        >
          <Search className="w-5 h-5 shrink-0 text-[#6B7280] dark:text-[#9EA6B8]" />
          <span className="text-sm truncate flex-1">Search restaurants, dishes, or cuisines...</span>
        </button>
      </div>

      {/* Category Filter Row (rendered strictly from real backend cuisines) */}
      {categories.length > 1 && (
        <section aria-label="Food categories">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {categories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`h-9 px-4 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#7C4DFF] border-[#7C4DFF] text-white'
                      : 'bg-white dark:bg-[#141720] border-[#E8EAF0] dark:border-[#252A38] text-[#374151] dark:text-[#D1D5DB] hover:border-[#C7B8FF] dark:hover:border-[#4D3E85]'
                  }`}
                >
                  {category === 'all' ? 'All' : category}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Offers Strip (rendered strictly from real backend coupons) */}
      {coupons.length > 0 && (
        <section aria-label="Available offers">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {coupons.map((offer) => (
              <button
                key={offer.code}
                type="button"
                onClick={onOpenOffers}
                className="flex items-center gap-3.5 p-3.5 rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-[#FAF9FF] dark:bg-[#171525] hover:border-[#C7B8FF] dark:hover:border-[#4D3E85] transition-colors text-left cursor-pointer"
              >
                <span className="w-10 h-10 rounded-xl bg-[#F2EDFF] dark:bg-[#271F45] text-[#7C4DFF] dark:text-[#B399FF] flex items-center justify-center shrink-0">
                  <TicketPercent className="w-5 h-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display font-bold text-sm text-[#111827] dark:text-[#F3F4F8] truncate">
                    {offer.title}
                  </p>
                  <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] truncate">
                    Code {offer.code} · Min {formatInr(offer.minOrder)}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-[#9CA3AF] shrink-0" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Restaurants List */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-64 rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-[#F4F5F9] dark:bg-[#181C26] animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={Store}
          title="Unable to Load Restaurants"
          description={error}
          action={
            <button
              type="button"
              onClick={onRefresh}
              className="h-10 px-5 rounded-full border border-[#E8EAF0] dark:border-[#252A38] bg-[#F4F5F9] dark:bg-[#181C26] text-xs font-display font-bold text-[#111827] dark:text-[#F3F4F8] inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#7C4DFF]" />
              Retry
            </button>
          }
        />
      ) : restaurants.length === 0 ? (
        <EmptyState
          icon={Store}
          title="No Restaurants Available"
          description="Connect your backend API to load live restaurants and menus."
          action={
            <button
              type="button"
              onClick={onRefresh}
              className="h-10 px-5 rounded-full border border-[#E8EAF0] dark:border-[#252A38] bg-[#F4F5F9] dark:bg-[#181C26] text-xs font-display font-bold text-[#111827] dark:text-[#F3F4F8] inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#7C4DFF]" />
              Refresh
            </button>
          }
        />
      ) : (
        <section>
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="font-display font-bold text-lg text-[#111827] dark:text-[#F3F4F8]">
              {selectedCategory === 'all' ? 'Restaurants' : selectedCategory}
            </h2>
            <button
              type="button"
              onClick={() => onOpenSearch('')}
              className="text-xs font-semibold text-[#7C4DFF] dark:text-[#B399FF] hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              See all
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRestaurants.map((restaurant) => (
              <button
                key={restaurant.id}
                type="button"
                onClick={() => onSelectRestaurant(restaurant)}
                className="group flex flex-col rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] overflow-hidden text-left hover:border-[#C7B8FF] dark:hover:border-[#4D3E85] transition-colors cursor-pointer"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4F5F9] dark:bg-[#181C26]">
                  <FoodImage
                    src={restaurant.coverImage}
                    alt={restaurant.name}
                    className={`w-full h-full transition-transform duration-300 group-hover:scale-[1.03] ${
                      !restaurant.isOpen ? 'grayscale opacity-75' : ''
                    }`}
                  />
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/65 to-transparent" />
                  <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white text-xs font-semibold">
                    <span>{restaurant.offerText ?? restaurant.deliveryTimeLabel}</span>
                    {!restaurant.isOpen && (
                      <span className="bg-black/70 px-2 py-0.5 rounded-md text-[11px]">Closed</span>
                    )}
                  </div>
                </div>

                <div className="p-3.5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display font-bold text-[15px] text-[#111827] dark:text-[#F3F4F8] truncate">
                      {restaurant.name}
                    </h3>
                    <span className="flex items-center gap-1 text-xs font-semibold text-[#111827] dark:text-[#F3F4F8] tabular-nums shrink-0">
                      <Star className="w-3.5 h-3.5 fill-[#0EA55B] text-[#0EA55B]" />
                      {restaurant.rating.toFixed(1)}
                    </span>
                  </div>

                  <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] truncate mt-0.5">
                    {restaurant.cuisines.join(' · ')}
                  </p>

                  <div className="mt-2.5 pt-2.5 border-t border-[#F0F1F5] dark:border-[#202430] flex items-center gap-2 text-xs text-[#6B7280] dark:text-[#9EA6B8] tabular-nums">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>{restaurant.deliveryTimeLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{restaurant.distanceKm.toFixed(1)} km</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{restaurant.locality}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Recommended Food Items */}
      {recommendedItems.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="font-display font-bold text-lg text-[#111827] dark:text-[#F3F4F8]">
              Recommended Dishes
            </h2>
            <button
              type="button"
              onClick={onOpenCart}
              className="text-xs font-semibold text-[#0EA55B] hover:underline cursor-pointer"
            >
              View cart
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {recommendedItems.slice(0, 6).map((food) => (
              <div
                key={food.id}
                className="flex items-center gap-3.5 p-3 rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720]"
              >
                <button
                  type="button"
                  onClick={() => onSelectFood(food)}
                  className="flex items-center gap-3.5 min-w-0 flex-1 text-left cursor-pointer"
                >
                  <FoodImage
                    src={food.image}
                    alt={food.name}
                    className="w-20 h-20 rounded-xl shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <DietaryMark type={food.dietary} />
                      <span className="text-[11px] text-[#6B7280] dark:text-[#9EA6B8] truncate">
                        {food.restaurantName}
                      </span>
                    </div>
                    <h3 className="font-display font-semibold text-sm text-[#111827] dark:text-[#F3F4F8] truncate mt-1">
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
                  </div>
                </button>

                <button
                  type="button"
                  disabled={!food.available}
                  onClick={() => onQuickAddFood(food)}
                  aria-label={`Add ${food.name} to cart`}
                  className="h-9 px-3 rounded-xl bg-[#E8F8F0] dark:bg-[#132E22] text-[#0EA55B] font-display font-semibold text-xs flex items-center gap-1 disabled:opacity-50 shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed Restaurants */}
      {recentlyViewed.length > 0 && (
        <section>
          <h2 className="font-display font-bold text-lg text-[#111827] dark:text-[#F3F4F8] mb-3">
            Recently Viewed
          </h2>
          <div className="flex items-stretch gap-3 overflow-x-auto no-scrollbar pb-1">
            {recentlyViewed.map((restaurant) => (
              <button
                key={restaurant.id}
                type="button"
                onClick={() => onSelectRestaurant(restaurant)}
                className="w-56 shrink-0 rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] p-2.5 flex items-center gap-3 text-left cursor-pointer"
              >
                <FoodImage
                  src={restaurant.coverImage}
                  alt={restaurant.name}
                  className="w-12 h-12 rounded-xl shrink-0"
                />
                <div className="min-w-0">
                  <p className="font-display font-semibold text-sm text-[#111827] dark:text-[#F3F4F8] truncate">
                    {restaurant.name}
                  </p>
                  <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] tabular-nums">
                    {restaurant.rating.toFixed(1)} · {restaurant.deliveryTimeLabel}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
