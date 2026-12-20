import { Home, ReceiptText, Search, ShoppingCart, User } from 'lucide-react';
import type { ScreenId } from '../types';

interface BottomNavProps {
  activeScreen: ScreenId;
  cartCount: number;
  onNavigate: (screen: ScreenId) => void;
}

const NAV_ITEMS: Array<{ id: ScreenId; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'cart', label: 'Cart', icon: ShoppingCart },
  { id: 'orders', label: 'Orders', icon: ReceiptText },
  { id: 'profile', label: 'Profile', icon: User },
];

export function BottomNav({ activeScreen, cartCount, onNavigate }: BottomNavProps) {
  const normalizedActive: ScreenId =
    activeScreen === 'restaurant' || activeScreen === 'food'
      ? 'search'
      : activeScreen === 'checkout' || activeScreen === 'payment'
        ? 'cart'
        : activeScreen === 'accounts' || activeScreen === 'bulk'
          ? 'profile'
          : activeScreen;

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0F1117]/95 backdrop-blur-md border-t border-[#E8EAF0] dark:border-[#252A38] pb-safe"
    >
      <div className="max-w-5xl mx-auto grid grid-cols-5 h-[60px] px-1">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = normalizedActive === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className="flex flex-col items-center justify-center gap-0.5 min-h-[44px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#7C4DFF]"
            >
              <span
                className={`relative px-3.5 py-1 rounded-full transition-colors ${
                  isActive
                    ? 'bg-[#F2EDFF] dark:bg-[#271F45] text-[#7C4DFF] dark:text-[#B399FF]'
                    : 'text-[#6B7280] dark:text-[#9EA6B8]'
                }`}
              >
                <Icon className="w-[19px] h-[19px]" strokeWidth={isActive ? 2.3 : 1.9} />
                {id === 'cart' && cartCount > 0 && (
                  <span className="absolute -top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#0EA55B] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {cartCount}
                  </span>
                )}
              </span>
              <span
                className={`text-[11px] leading-tight whitespace-nowrap ${
                  isActive
                    ? 'font-semibold text-[#7C4DFF] dark:text-[#B399FF]'
                    : 'font-medium text-[#6B7280] dark:text-[#9EA6B8]'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
