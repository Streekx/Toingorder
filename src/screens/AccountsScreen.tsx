import {
  Check,
  Code2,
  Lock,
  RefreshCw,
  Search,
  Send,
  Smartphone,
  Trash2,
  User,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import type { AccountUsageStatus, SavedAccount } from '../types';
import {
  formatE164India,
  normalizeIndianPhoneDigits,
  validateIndianMobile,
} from '../utils/format';

interface AccountsScreenProps {
  accounts: SavedAccount[];
  activeAccountId: string | null;
  loading: boolean;
  onSelectAccount: (accountId: string) => void;
  onLoginPhone: (phoneE164: string) => Promise<{ ok: boolean; message: string }>;
  onLoginJson: (payload: Record<string, unknown>) => Promise<{ ok: boolean; message: string }>;
  onToggleStatus: (accountId: string, nextStatus: AccountUsageStatus) => Promise<void>;
  onDeleteAccount: (accountId: string) => Promise<void>;
  onRefresh: () => Promise<void>;
}

const JSON_PLACEHOLDER = `{
  "mobile": "9876543210",
  "token": "xxxxx",
  "sid": "xxxxx",
  "tid": "xxxxx",
  "deviceId": "xxxxx"
}`;

export function AccountsScreen({
  accounts,
  activeAccountId,
  loading,
  onSelectAccount,
  onLoginPhone,
  onLoginJson,
  onToggleStatus,
  onDeleteAccount,
  onRefresh,
}: AccountsScreenProps) {
  const [mode, setMode] = useState<'number' | 'json'>('number');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [jsonText, setJsonText] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formStatus, setFormStatus] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | AccountUsageStatus>('all');
  const [deleteTarget, setDeleteTarget] = useState<SavedAccount | null>(null);

  const filteredAccounts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return accounts.filter((acc) => {
      if (filter !== 'all' && acc.status !== filter) return false;
      if (q) {
        return (
          acc.name.toLowerCase().includes(q) ||
          acc.phone.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [accounts, searchQuery, filter]);

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateIndianMobile(phoneDigits);
    if (!check.valid) {
      setFormError(check.error ?? 'Enter a valid 10-digit mobile number.');
      return;
    }
    setFormError(null);
    setFormStatus(null);
    setSubmitting(true);
    try {
      const res = await onLoginPhone(formatE164India(phoneDigits));
      if (res.ok) {
        setFormStatus(res.message);
        setPhoneDigits('');
      } else {
        setFormError(res.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleJsonSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = jsonText.trim();
    if (!trimmed) {
      setFormError('Paste session JSON to continue.');
      return;
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      setFormError('Invalid JSON syntax. Please check braces, quotes, and commas.');
      return;
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      setFormError('Session JSON must be a JSON object.');
      return;
    }

    setFormError(null);
    setFormStatus(null);
    setSubmitting(true);
    try {
      const res = await onLoginJson(parsed as Record<string, unknown>);
      // Clear sensitive input immediately regardless of outcome
      setJsonText('');
      if (res.ok) {
        setFormStatus(res.message);
      } else {
        setFormError(res.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 pb-28 max-w-lg mx-auto">
      {/* Add Account Card matching Screenshots 2 & 7 */}
      <section className="rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] p-4 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#F2EDFF] dark:bg-[#271F45] text-[#7C4DFF] dark:text-[#B399FF] flex items-center justify-center shrink-0">
              <UserPlus className="w-4 h-4" />
            </span>
            <h2 className="font-display font-bold text-base text-[#111827] dark:text-[#F3F4F8]">
              Add Account
            </h2>
          </div>

          <div className="p-0.5 rounded-full bg-[#F0F2F7] dark:bg-[#181C26] flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMode('number');
                setFormError(null);
                setFormStatus(null);
              }}
              className={`h-8 px-3 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                mode === 'number'
                  ? 'bg-[#7C4DFF] text-white'
                  : 'text-[#6B7280] dark:text-[#9EA6B8]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Number
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('json');
                setFormError(null);
                setFormStatus(null);
              }}
              className={`h-8 px-3 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                mode === 'json'
                  ? 'bg-[#7C4DFF] text-white'
                  : 'text-[#6B7280] dark:text-[#9EA6B8]'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              JSON
            </button>
          </div>
        </div>

        {mode === 'number' ? (
          <form onSubmit={handlePhoneSubmit} className="space-y-3" noValidate>
            <label className="block">
              <span className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">
                Mobile Number
              </span>
              <div
                className={`mt-1.5 h-12 rounded-xl bg-[#F4F5F9] dark:bg-[#181C26] border flex items-center overflow-hidden ${
                  formError
                    ? 'border-[#DC2626]'
                    : 'border-transparent focus-within:border-[#7C4DFF]'
                }`}
              >
                <span className="h-full px-3.5 flex items-center gap-1.5 border-r border-[#E2E4EC] dark:border-[#2B3142] text-sm font-semibold text-[#111827] dark:text-[#F3F4F8] tabular-nums shrink-0">
                  <span>IN</span>
                  <span>+91</span>
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={phoneDigits}
                  onChange={(e) => {
                    setPhoneDigits(normalizeIndianPhoneDigits(e.target.value));
                    if (formError) setFormError(null);
                  }}
                  placeholder="Enter Mobile Number"
                  className="flex-1 h-full px-3.5 bg-transparent text-sm text-[#111827] dark:text-[#F3F4F8] placeholder:text-[#9CA3AF] tabular-nums outline-none"
                />
              </div>
            </label>

            {formError && (
              <p className="text-xs font-medium text-[#DC2626] dark:text-[#F87171]">{formError}</p>
            )}
            {formStatus && (
              <p className="text-xs font-medium text-[#0EA55B]">{formStatus}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-xl bg-[#7C4DFF] hover:bg-[#6A3BF0] active:scale-[0.99] disabled:opacity-60 text-white font-display font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Submitting...' : 'Continue with Number'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleJsonSubmit} className="space-y-3" noValidate>
            <label className="block">
              <span className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">
                Session JSON or Key
              </span>
              <textarea
                rows={6}
                value={jsonText}
                onChange={(e) => {
                  setJsonText(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder={JSON_PLACEHOLDER}
                spellCheck={false}
                className={`mt-1.5 w-full p-3.5 rounded-xl bg-[#F4F5F9] dark:bg-[#181C26] font-mono text-xs text-[#111827] dark:text-[#F3F4F8] placeholder:text-[#9CA3AF] border outline-none resize-none ${
                  formError
                    ? 'border-[#DC2626]'
                    : 'border-transparent focus:border-[#7C4DFF]'
                }`}
              />
            </label>

            {formError && (
              <p className="text-xs font-medium text-[#DC2626] dark:text-[#F87171]">{formError}</p>
            )}
            {formStatus && (
              <p className="text-xs font-medium text-[#0EA55B]">{formStatus}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-xl bg-[#7C4DFF] hover:bg-[#6A3BF0] active:scale-[0.99] disabled:opacity-60 text-white font-display font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              {submitting ? 'Signing in...' : 'Login Via JSON'}
            </button>
          </form>
        )}
      </section>

      {/* Saved Accounts Section matching Screenshot 2 */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#7C4DFF]" />
            <h3 className="font-display font-bold text-sm text-[#111827] dark:text-[#F3F4F8]">
              Saved Accounts
            </h3>
            <span className="text-xs font-semibold text-[#6B7280] dark:text-[#9EA6B8] tabular-nums">
              {accounts.length}
            </span>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onRefresh}
            className="h-8 px-2.5 rounded-lg text-xs font-medium text-[#6B7280] hover:text-[#111827] dark:hover:text-[#F3F4F8] flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Account..."
            className="w-full h-10 pl-10 pr-3 rounded-xl bg-[#F4F5F9] dark:bg-[#181C26] text-xs text-[#111827] dark:text-[#F3F4F8] placeholder:text-[#9CA3AF] outline-none border border-transparent focus:border-[#7C4DFF]"
          />
        </div>

        <div className="flex items-center gap-2">
          {(['all', 'fresh', 'used'] as const).map((tab) => {
            const active = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`h-8 px-3.5 rounded-lg text-xs font-semibold border capitalize transition-colors cursor-pointer ${
                  active
                    ? tab === 'fresh'
                      ? 'bg-[#0EA55B] border-[#0EA55B] text-white'
                      : 'bg-[#7C4DFF] border-[#7C4DFF] text-white'
                    : 'bg-white dark:bg-[#141720] border-[#E8EAF0] dark:border-[#252A38] text-[#374151] dark:text-[#D1D5DB]'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="space-y-2.5" aria-busy="true">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-20 rounded-2xl bg-[#F4F5F9] dark:bg-[#181C26] border border-[#E8EAF0] dark:border-[#252A38] animate-pulse"
              />
            ))}
          </div>
        ) : filteredAccounts.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No Saved Accounts"
            description="Accounts added through your connected backend using Number or JSON login will appear here."
          />
        ) : (
          <div className="space-y-2.5">
            {filteredAccounts.map((acc) => {
              const isSelected = acc.id === activeAccountId;
              const nextStatus: AccountUsageStatus = acc.status === 'fresh' ? 'used' : 'fresh';
              return (
                <div
                  key={acc.id}
                  className={`rounded-2xl border p-3.5 flex items-center gap-3 transition-colors ${
                    isSelected
                      ? 'border-[#7C4DFF] bg-[#F7F4FF] dark:bg-[#1E1A33]'
                      : 'border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectAccount(acc.id)}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-[#7C4DFF] text-white'
                          : 'bg-[#F2EDFF] dark:bg-[#271F45] text-[#7C4DFF]'
                      }`}
                    >
                      {isSelected ? <Check className="w-4 h-4" /> : <User className="w-4 h-4" />}
                    </span>
                    <div className="min-w-0">
                      <p className="font-display font-bold text-sm text-[#111827] dark:text-[#F3F4F8] truncate">
                        {acc.name}
                      </p>
                      <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] tabular-nums truncate">
                        {acc.phone} · {acc.addressCount} addr
                      </p>
                    </div>
                  </button>

                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span
                      className={`text-[11px] font-bold uppercase ${
                        acc.status === 'fresh'
                          ? 'text-[#0EA55B]'
                          : 'text-[#6B7280] dark:text-[#9EA6B8]'
                      }`}
                    >
                      {acc.status}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleStatus(acc.id, nextStatus)}
                        className="h-7 px-2.5 rounded-lg border border-[#E8EAF0] dark:border-[#252A38] text-[11px] font-medium text-[#374151] dark:text-[#D1D5DB] flex items-center gap-1 cursor-pointer"
                      >
                        <Lock className="w-3 h-3" />
                        {acc.status === 'fresh' ? 'Mark Used' : 'Mark Fresh'}
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${acc.name}`}
                        onClick={() => setDeleteTarget(acc)}
                        className="w-7 h-7 rounded-lg text-[#DC2626] hover:bg-[#FEF2F2] dark:hover:bg-[#2C1616] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove saved account?"
        description={`Remove ${deleteTarget?.name ?? 'this account'} (${deleteTarget?.phone ?? ''}) from your backend account list?`}
        confirmLabel="Remove"
        destructive
        onConfirm={async () => {
          if (deleteTarget) await onDeleteAccount(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
