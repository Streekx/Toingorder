import { ArrowLeft, ChevronDown, Moon, Sun, UserCheck } from 'lucide-react';
import type { SavedAccount, ScreenId } from '../types';

interface AppHeaderProps {
  screen: ScreenId;
  title?: string;
  showBack: boolean;
  onBack: () => void;
  onLogoClick: () => void;
  onAccountClick: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  activeAccount: SavedAccount | null;
}

export function AppHeader({
  screen,
  title,
  showBack,
  onBack,
  onLogoClick,
  onAccountClick,
  isDark,
  onToggleTheme,
  activeAccount,
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 pt-safe bg-white/95 dark:bg-[#0F1117]/95 backdrop-blur-md border-b border-[#E8EAF0] dark:border-[#252A38]">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {showBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="w-10 h-10 -ml-1.5 rounded-xl flex items-center justify-center text-[#111827] dark:text-[#F3F4F8] hover:bg-[#F4F5F9] dark:hover:bg-[#181C26] active:scale-95 transition-all shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onLogoClick}
              className="flex items-center gap-2.5 min-w-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C4DFF] rounded-xl"
            >
              <span className="w-8 h-8 rounded-[10px] bg-[#7C4DFF] text-white font-display font-extrabold text-lg flex items-center justify-center shrink-0">
                T
              </span>
              <span className="font-display font-bold text-[19px] tracking-tight text-[#111827] dark:text-[#F3F4F8] whitespace-nowrap">
                Toing
              </span>
            </button>
          )}
          {showBack && title && (
            <h1 className="font-display font-semibold text-base text-[#111827] dark:text-[#F3F4F8] truncate">
              {title}
            </h1>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {screen !== 'payment' && (
            <button
              type="button"
              onClick={onAccountClick}
              className="h-9 px-3 rounded-full border border-[#DDD4FF] dark:border-[#392F61] bg-[#F7F4FF] dark:bg-[#1E1A33] text-[#5B35D5] dark:text-[#C5B3FF] text-xs font-medium flex items-center gap-1.5 hover:bg-[#EFEAFF] dark:hover:bg-[#272142] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5 shrink-0" />
              <span className="tabular-nums max-w-[110px] truncate">
                {activeAccount ? activeAccount.phone : 'Accounts'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 shrink-0 opacity-75" />
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-9 h-9 rounded-full bg-[#F4F5F9] dark:bg-[#181C26] text-[#111827] dark:text-[#F3F4F8] flex items-center justify-center hover:bg-[#E8EAF0] dark:hover:bg-[#252A38] active:scale-95 transition-all shrink-0 cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
