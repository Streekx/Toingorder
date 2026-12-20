import { ChevronRight, ShoppingBag } from 'lucide-react';
import { formatInr } from '../utils/format';

interface FloatingCartBarProps {
  itemCount: number;
  restaurantName: string;
  totalAmount: number;
  onViewCart: () => void;
}

export function FloatingCartBar({
  itemCount,
  restaurantName,
  totalAmount,
  onViewCart,
}: FloatingCartBarProps) {
  if (itemCount <= 0) return null;

  return (
    <div className="fixed bottom-[72px] left-0 right-0 z-30 px-4 pointer-events-none">
      <div className="max-w-5xl mx-auto">
        <button
          type="button"
          onClick={onViewCart}
          className="pointer-events-auto w-full sm:w-auto sm:min-w-[340px] sm:ml-auto bg-[#0EA55B] hover:bg-[#0B8F4E] active:scale-[0.99] text-white rounded-2xl px-4 py-3 flex items-center justify-between gap-4 shadow-lg shadow-[#0EA55B]/20 transition-all cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-white/18 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-[18px] h-[18px]" />
            </span>
            <div className="text-left min-w-0">
              <p className="text-xs text-white/90 truncate">
                {itemCount} {itemCount === 1 ? 'item' : 'items'} · {restaurantName}
              </p>
              <p className="font-display font-bold text-sm tabular-nums leading-tight">
                {formatInr(totalAmount)}
              </p>
            </div>
          </div>

          <span className="flex items-center gap-1 font-display font-semibold text-sm whitespace-nowrap shrink-0">
            View Cart
            <ChevronRight className="w-4 h-4" />
          </span>
        </button>
      </div>
    </div>
  );
}
