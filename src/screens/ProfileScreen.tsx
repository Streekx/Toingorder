import { Check, ChevronRight, User, Users, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { TelegramUserContext, UserProfileDetails } from '../types';

interface ProfileScreenProps {
  telegramUser: TelegramUserContext;
  profile: UserProfileDetails;
  accountCount: number;
  freshAccountCount: number;
  savingProfile: boolean;
  onSaveProfile: (details: UserProfileDetails) => Promise<void>;
  onOpenAccounts: () => void;
  onOpenBulkOrder: () => void;
}

export function ProfileScreen({
  telegramUser,
  profile,
  accountCount,
  freshAccountCount,
  savingProfile,
  onSaveProfile,
  onOpenAccounts,
  onOpenBulkOrder,
}: ProfileScreenProps) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [shortDetails, setShortDetails] = useState(profile.shortDetails);
  const [error, setError] = useState<string | null>(null);
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    setDisplayName(profile.displayName);
    setShortDetails(profile.shortDetails);
  }, [profile.displayName, profile.shortDetails]);

  const isDirty =
    displayName.trim() !== profile.displayName ||
    shortDetails.trim() !== profile.shortDetails;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = displayName.trim();
    if (!trimmedName) {
      setError('Enter a profile name.');
      return;
    }
    setError(null);
    await onSaveProfile({
      displayName: trimmedName,
      shortDetails: shortDetails.trim(),
    });
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 2000);
  };

  return (
    <div className="space-y-4 pb-28 max-w-lg mx-auto">
      {/* Minimal Profile Edit Card */}
      <section className="rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] p-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-3.5">
            {telegramUser.photoUrl ? (
              <img
                src={telegramUser.photoUrl}
                alt={displayName || telegramUser.firstName}
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-[#E8EAF0] dark:border-[#252A38]"
              />
            ) : (
              <span className="w-14 h-14 rounded-2xl bg-[#F2EDFF] dark:bg-[#271F45] text-[#7C4DFF] dark:text-[#B399FF] flex items-center justify-center shrink-0">
                <User className="w-6 h-6" />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="font-display font-bold text-base text-[#111827] dark:text-[#F3F4F8] truncate">
                {displayName.trim() || telegramUser.firstName}
              </p>
              {telegramUser.username && (
                <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] truncate">
                  @{telegramUser.username}
                </p>
              )}
            </div>
          </div>

          <label className="block">
            <span className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">
              Profile Name
            </span>
            <input
              type="text"
              maxLength={60}
              value={displayName}
              onChange={(e) => {
                setDisplayName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Your name"
              className="mt-1.5 w-full h-11 px-3.5 rounded-xl bg-[#F4F5F9] dark:bg-[#181C26] text-sm text-[#111827] dark:text-[#F3F4F8] border border-transparent focus:border-[#7C4DFF] outline-none"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">
              Short Details
            </span>
            <textarea
              rows={2}
              maxLength={140}
              value={shortDetails}
              onChange={(e) => setShortDetails(e.target.value)}
              placeholder="Short note or delivery preference"
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl bg-[#F4F5F9] dark:bg-[#181C26] text-sm text-[#111827] dark:text-[#F3F4F8] border border-transparent focus:border-[#7C4DFF] outline-none resize-none"
            />
          </label>

          {error && (
            <p className="text-xs font-medium text-[#DC2626] dark:text-[#F87171]">{error}</p>
          )}

          <button
            type="submit"
            disabled={savingProfile || (!isDirty && !savedFeedback)}
            className="w-full h-11 rounded-xl bg-[#7C4DFF] hover:bg-[#6A3BF0] disabled:opacity-50 disabled:cursor-not-allowed text-white font-display font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {savedFeedback ? (
              <>
                <Check className="w-4 h-4" />
                Saved
              </>
            ) : savingProfile ? (
              'Saving...'
            ) : (
              'Save Profile'
            )}
          </button>
        </form>
      </section>

      {/* Accounts Shortcut */}
      <button
        type="button"
        onClick={onOpenAccounts}
        className="w-full rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] p-4 flex items-center gap-3.5 text-left hover:border-[#C7B8FF] dark:hover:border-[#4D3E85] transition-colors cursor-pointer"
      >
        <span className="w-11 h-11 rounded-xl bg-[#F2EDFF] dark:bg-[#271F45] text-[#7C4DFF] dark:text-[#B399FF] flex items-center justify-center shrink-0">
          <Users className="w-5 h-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display font-bold text-[15px] text-[#111827] dark:text-[#F3F4F8]">
            Accounts
          </p>
          <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] tabular-nums">
            {accountCount} saved · Number & JSON login
          </p>
        </div>
        <ChevronRight className="w-4 h-4 text-[#9CA3AF] shrink-0" />
      </button>

      {/* Bulk Order Shortcut matching Screenshot 6 */}
      <button
        type="button"
        onClick={onOpenBulkOrder}
        className="w-full rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] p-4 flex items-center gap-3.5 text-left hover:border-[#C7B8FF] dark:hover:border-[#4D3E85] transition-colors cursor-pointer"
      >
        <span className="w-11 h-11 rounded-xl bg-[#F2EDFF] dark:bg-[#271F45] text-[#7C4DFF] dark:text-[#B399FF] flex items-center justify-center shrink-0">
          <Zap className="w-5 h-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display font-bold text-[15px] text-[#111827] dark:text-[#F3F4F8]">
            Bulk Order
          </p>
          <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] tabular-nums">
            {freshAccountCount} fresh accounts ready
          </p>
        </div>
        <ChevronRight className="w-4 h-4 text-[#9CA3AF] shrink-0" />
      </button>
    </div>
  );
}
