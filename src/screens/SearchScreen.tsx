import {
  ChevronDown,
  Clock,
  MapPin,
  Search,
  SlidersHorizontal,
  Star,
  Store,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { EmptyState } from '../components/EmptyState';
import { FoodImage } from '../components/FoodImage';
import { fetchRestaurants } from '../services/toingApi';
import type { Address, Restaurant, RestaurantFilters } from '../types';

interface SearchScreenProps {
  initialQuery: string;
  activeAccountId: string | null;
  selectedAddress: Address | null;
  onOpenAddresses: () => void;
  onSelectRestaurant: (restaurant: Restaurant) => void;
}

export function SearchScreen({
  initialQuery,
  activeAccountId,
  selectedAddress,
  onOpenAddresses,
  onSelectRestaurant,
}: SearchScreenProps) {
  const [query, setQuery] = useState(initialQuery);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<RestaurantFilters>({
    maxDistanceKm: null,
    minRating: null,
    maxDeliveryMins: null,
    openOnly: false,
  });
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Restaurant[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(Boolean(initialQuery.trim()));
  const [retryNonce, setRetryNonce] = useState(0);

  const activeFilterCount =
    (filters.maxDistanceKm != null ? 1 : 0) +
    (filters.minRating != null ? 1 : 0) +
    (filters.maxDeliveryMins != null ? 1 : 0) +
    (filters.openOnly ? 1 : 0);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed && activeFilterCount === 0) {
      setHasSearched(false);
      setResults([]);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setHasSearched(true);

    const timer = window.setTimeout(async () => {
      const response = await fetchRestaurants(
        {
          ...filters,
          query: trimmed,
        },
        activeAccountId
      );
      if (cancelled) return;
      if (response.ok && response.data) {
        setResults(response.data);
        setError(null);
      } else {
        setResults([]);
        setError(response.error ?? 'Failed to search restaurants.');
      }
      setLoading(false);
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, filters, activeFilterCount, activeAccountId, retryNonce]);

  const clearFilters = () => {
    setFilters({
      maxDistanceKm: null,
      minRating: null,
      maxDeliveryMins: null,
      openOnly: false,
    });
  };

  return (
    <div className="space-y-4 pb-28">
      <button
        type="button"
        onClick={onOpenAddresses}
        className="w-full flex items-center gap-3 p-3.5 rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] hover:border-[#D4C7FF] dark:hover:border-[#4D3E85] transition-colors text-left cursor-pointer"
      >
        <span className="w-10 h-10 rounded-xl bg-[#F2EDFF] dark:bg-[#271F45] text-[#7C4DFF] dark:text-[#B399FF] flex items-center justify-center shrink-0">
          <MapPin className="w-5 h-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold tracking-wide text-[#6B7280] dark:text-[#9EA6B8] uppercase">
            Deliver to
          </p>
          <p className="font-display font-bold text-sm text-[#111827] dark:text-[#F3F4F8] truncate">
            {selectedAddress ? selectedAddress.label : 'Select Address'}
          </p>
          <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] truncate">
            {selectedAddress
              ? `${selectedAddress.line1}, ${selectedAddress.city}`
              : 'Tap to choose or add a delivery address'}
          </p>
        </div>
        <ChevronDown className="w-4 h-4 text-[#7C4DFF] shrink-0" />
      </button>

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-[18px] h-[18px] text-[#6B7280] dark:text-[#9EA6B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for restaurants..."
            className="w-full h-12 pl-10 pr-10 rounded-2xl bg-[#F4F5F9] dark:bg-[#181C26] text-sm text-[#111827] dark:text-[#F3F4F8] placeholder:text-[#9CA3AF] border border-transparent focus:border-[#7C4DFF] focus:bg-white dark:focus:bg-[#141720] outline-none transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B7280] hover:bg-[#E8EAF0] dark:hover:bg-[#252A38] absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          aria-expanded={showFilters}
          className={`h-12 px-3.5 rounded-2xl border flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            showFilters || activeFilterCount > 0
              ? 'border-[#7C4DFF] bg-[#F2EDFF] dark:bg-[#271F45] text-[#7C4DFF] dark:text-[#C5B3FF]'
              : 'border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] text-[#374151] dark:text-[#D1D5DB]'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
        </button>
      </div>

      {showFilters && (
        <div className="p-4 rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] space-y-3.5 animate-fade-fast">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-sm text-[#111827] dark:text-[#F3F4F8]">
              Filter Results
            </h3>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-[#7C4DFF] hover:underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="w-20 font-medium text-[#6B7280] dark:text-[#9EA6B8]">Distance</span>
              {[2, 3, 5].map((km) => (
                <button
                  key={km}
                  type="button"
                  onClick={() =>
                    setFilters((f) => ({
                      ...f,
                      maxDistanceKm: f.maxDistanceKm === km ? null : km,
                    }))
                  }
                  className={`h-8 px-3 rounded-lg border font-medium tabular-nums cursor-pointer ${
                    filters.maxDistanceKm === km
                      ? 'bg-[#7C4DFF] border-[#7C4DFF] text-white'
                      : 'border-[#E8EAF0] dark:border-[#252A38] text-[#374151] dark:text-[#D1D5DB]'
                  }`}
                >
                  Within {km} km
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="w-20 font-medium text-[#6B7280] dark:text-[#9EA6B8]">Rating</span>
              {[4.0, 4.3, 4.5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() =>
                    setFilters((f) => ({
                      ...f,
                      minRating: f.minRating === rating ? null : rating,
                    }))
                  }
                  className={`h-8 px-3 rounded-lg border font-medium tabular-nums cursor-pointer ${
                    filters.minRating === rating
                      ? 'bg-[#7C4DFF] border-[#7C4DFF] text-white'
                      : 'border-[#E8EAF0] dark:border-[#252A38] text-[#374151] dark:text-[#D1D5DB]'
                  }`}
                >
                  {rating.toFixed(1)}+ ★
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="w-20 font-medium text-[#6B7280] dark:text-[#9EA6B8]">Delivery</span>
              {[20, 30, 45].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() =>
                    setFilters((f) => ({
                      ...f,
                      maxDeliveryMins: f.maxDeliveryMins === mins ? null : mins,
                    }))
                  }
                  className={`h-8 px-3 rounded-lg border font-medium tabular-nums cursor-pointer ${
                    filters.maxDeliveryMins === mins
                      ? 'bg-[#7C4DFF] border-[#7C4DFF] text-white'
                      : 'border-[#E8EAF0] dark:border-[#252A38] text-[#374151] dark:text-[#D1D5DB]'
                  }`}
                >
                  Under {mins} min
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="w-20 font-medium text-[#6B7280] dark:text-[#9EA6B8]">Status</span>
              <button
                type="button"
                onClick={() => setFilters((f) => ({ ...f, openOnly: !f.openOnly }))}
                className={`h-8 px-3 rounded-lg border font-medium cursor-pointer ${
                  filters.openOnly
                    ? 'bg-[#0EA55B] border-[#0EA55B] text-white'
                    : 'border-[#E8EAF0] dark:border-[#252A38] text-[#374151] dark:text-[#D1D5DB]'
                }`}
              >
                Open now only
              </button>
            </div>
          </div>
        </div>
      )}

      {!hasSearched ? (
        <div className="pt-8">
          <EmptyState
            icon={Store}
            title="Search Restaurants"
            description="Type a restaurant name to see its live menu and add dishes to your cart."
          />
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3" aria-busy="true">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-28 rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-[#F4F5F9] dark:bg-[#181C26] animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={Store}
          title="Search Unavailable"
          description={error}
          action={
            <button
              type="button"
              onClick={() => setRetryNonce((n) => n + 1)}
              className="h-10 px-5 rounded-xl bg-[#7C4DFF] text-white text-sm font-semibold cursor-pointer"
            >
              Retry
            </button>
          }
        />
      ) : results.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No Results Found"
          description="No live restaurants matched your search criteria."
          action={
            <button
              type="button"
              onClick={() => {
                setQuery('');
                clearFilters();
              }}
              className="h-10 px-5 rounded-xl border border-[#E8EAF0] dark:border-[#252A38] text-sm font-semibold text-[#111827] dark:text-[#F3F4F8] hover:bg-[#F4F5F9] dark:hover:bg-[#181C26] cursor-pointer"
            >
              Clear Search & Filters
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          <p className="text-xs font-medium text-[#6B7280] dark:text-[#9EA6B8] tabular-nums">
            {results.length} {results.length === 1 ? 'restaurant' : 'restaurants'} found
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {results.map((restaurant) => (
              <button
                key={restaurant.id}
                type="button"
                onClick={() => onSelectRestaurant(restaurant)}
                className="flex items-center gap-3.5 p-3 rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] hover:border-[#C7B8FF] dark:hover:border-[#4D3E85] transition-colors text-left cursor-pointer"
              >
                <FoodImage
                  src={restaurant.coverImage}
                  alt={restaurant.name}
                  className={`w-24 h-24 rounded-xl shrink-0 ${
                    !restaurant.isOpen ? 'grayscale opacity-70' : ''
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display font-bold text-[15px] text-[#111827] dark:text-[#F3F4F8] truncate">
                      {restaurant.name}
                    </h3>
                    <span className="flex items-center gap-1 text-xs font-semibold tabular-nums shrink-0">
                      <Star className="w-3.5 h-3.5 fill-[#0EA55B] text-[#0EA55B]" />
                      {restaurant.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] truncate mt-0.5">
                    {restaurant.cuisines.join(' · ')}
                  </p>
                  <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] truncate mt-1">
                    {restaurant.locality}
                  </p>
                  <div className="mt-2 flex items-center gap-2 text-xs text-[#6B7280] dark:text-[#9EA6B8] tabular-nums">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>{restaurant.deliveryTimeLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{restaurant.distanceKm.toFixed(1)} km</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
