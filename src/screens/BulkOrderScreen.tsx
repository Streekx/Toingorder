import {
  Check,
  CheckCircle2,
  MapPin,
  ShoppingBag,
  Users,
  XCircle,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import type {
  Address,
  BillSummary,
  BulkOrderResultItem,
  CartItem,
  SavedAccount,
} from '../types';
import { formatInr } from '../utils/format';

interface BulkOrderScreenProps {
  accounts: SavedAccount[];
  cartItems: CartItem[];
  bill: BillSummary;
  selectedAddress: Address | null;
  submitting: boolean;
  results: BulkOrderResultItem[] | null;
  onOpenAddresses: () => void;
  onOpenAccounts: () => void;
  onBrowseRestaurants: () => void;
  onSubmitBulkOrder: (accountIds: string[], paymentMethod: string) => Promise<void>;
}

export function BulkOrderScreen({
  accounts,
  cartItems,
  bill,
  selectedAddress,
  submitting,
  results,
  onOpenAddresses,
  onOpenAccounts,
  onBrowseRestaurants,
  onSubmitBulkOrder,
}: BulkOrderScreenProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const toggleAccount = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAllFresh = () => {
    const freshIds = accounts.filter((a) => a.status === 'fresh').map((a) => a.id);
    setSelectedIds(freshIds);
  };

  const clearSelection = () => setSelectedIds([]);

  const canSubmit =
    selectedIds.length > 0 &&
    cartItems.length > 0 &&
    Boolean(selectedAddress) &&
    !submitting;

  const estimatedBatchTotal = bill.total * selectedIds.length;

  if (accounts.length === 0) {
    return (
      <div className="pb-28 pt-6 max-w-lg mx-auto">
        <EmptyState
          icon={Users}
          title="No Accounts Available"
          description="Add accounts via Number or JSON login to place orders across multiple accounts together."
          action={
            <button
              type="button"
              onClick={onOpenAccounts}
              className="h-11 px-6 rounded-xl bg-[#7C4DFF] hover:bg-[#6A3BF0] text-white font-display font-semibold text-sm cursor-pointer"
            >
              Add Accounts
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-36 max-w-lg mx-auto">
      {/* Cart & Address Readiness */}
      <section className="rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-[#F2EDFF] dark:bg-[#271F45] text-[#7C4DFF] flex items-center justify-center shrink-0">
              <ShoppingBag className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="font-display font-bold text-sm text-[#111827] dark:text-[#F3F4F8]">
                {cartItems.length > 0
                  ? `${cartItems.reduce((s, i) => s + i.quantity, 0)} items per account`
                  : 'Cart is empty'}
              </p>
              <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] tabular-nums truncate">
                {cartItems.length > 0
                  ? `${formatInr(bill.total, true)} per order`
                  : 'Add dishes to your cart first'}
              </p>
            </div>
          </div>

          {cartItems.length === 0 && (
            <button
              type="button"
              onClick={onBrowseRestaurants}
              className="h-9 px-3 rounded-xl bg-[#F2EDFF] dark:bg-[#271F45] text-[#7C4DFF] text-xs font-semibold shrink-0 cursor-pointer"
            >
              Browse
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenAddresses}
          className="w-full pt-3 border-t border-[#F0F1F5] dark:border-[#202430] flex items-center gap-2.5 text-left cursor-pointer"
        >
          <MapPin className="w-4 h-4 text-[#7C4DFF] shrink-0" />
          <span className="text-xs text-[#374151] dark:text-[#D1D5DB] truncate flex-1">
            {selectedAddress
              ? `${selectedAddress.label}: ${selectedAddress.line1}, ${selectedAddress.city}`
              : 'Select delivery address'}
          </span>
          <span className="text-xs font-semibold text-[#7C4DFF] shrink-0">
            {selectedAddress ? 'Change' : 'Select'}
          </span>
        </button>
      </section>

      {/* Account Multi-Select */}
      <section className="rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display font-bold text-sm text-[#111827] dark:text-[#F3F4F8] tabular-nums">
            Select Accounts ({selectedIds.length})
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={selectAllFresh}
              className="text-xs font-semibold text-[#0EA55B] hover:underline cursor-pointer"
            >
              Select fresh
            </button>
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={clearSelection}
                className="text-xs font-medium text-[#6B7280] hover:underline cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="divide-y divide-[#F0F1F5] dark:divide-[#202430]">
          {accounts.map((acc) => {
            const checked = selectedIds.includes(acc.id);
            return (
              <button
                key={acc.id}
                type="button"
                onClick={() => toggleAccount(acc.id)}
                className="w-full py-3 flex items-center gap-3 text-left cursor-pointer"
              >
                <span
                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    checked
                      ? 'bg-[#7C4DFF] border-[#7C4DFF] text-white'
                      : 'border-[#D1D5DB] dark:border-[#4B5563]'
                  }`}
                >
                  {checked && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display font-semibold text-sm text-[#111827] dark:text-[#F3F4F8] truncate">
                    {acc.name}
                  </p>
                  <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] tabular-nums">
                    {acc.phone}
                  </p>
                </div>
                <span
                  className={`text-[11px] font-bold uppercase ${
                    acc.status === 'fresh'
                      ? 'text-[#0EA55B]'
                      : 'text-[#6B7280] dark:text-[#9EA6B8]'
                  }`}
                >
                  {acc.status}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Payment Method */}
      <section className="rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] p-4 space-y-2.5">
        <p className="font-display font-bold text-sm text-[#111827] dark:text-[#F3F4F8]">
          Payment Method
        </p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: 'upi', label: 'UPI / QR' },
            { id: 'cod', label: 'Pay on Delivery' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setPaymentMethod(m.id)}
              className={`h-10 rounded-xl border text-xs font-semibold cursor-pointer ${
                paymentMethod === m.id
                  ? 'border-[#7C4DFF] bg-[#F2EDFF] dark:bg-[#271F45] text-[#7C4DFF] dark:text-[#C5B3FF]'
                  : 'border-[#E8EAF0] dark:border-[#252A38] text-[#374151] dark:text-[#D1D5DB]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </section>

      {/* Batch Execution Results returned by Backend */}
      {results && results.length > 0 && (
        <section className="rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] p-4 space-y-2.5">
          <h3 className="font-display font-bold text-sm text-[#111827] dark:text-[#F3F4F8]">
            Order Results
          </h3>
          <div className="divide-y divide-[#F0F1F5] dark:divide-[#202430]">
            {results.map((item) => (
              <div key={item.accountId} className="py-2.5 flex items-start gap-2.5">
                {item.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-[#0EA55B] shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#111827] dark:text-[#F3F4F8] tabular-nums">
                    {item.accountName} · {item.phone}
                  </p>
                  <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8]">{item.message}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Sticky Submit Bar */}
      <div className="fixed bottom-[64px] left-0 right-0 z-30 p-3.5 bg-white/95 dark:bg-[#0F1117]/95 backdrop-blur-md border-t border-[#E8EAF0] dark:border-[#252A38]">
        <div className="max-w-lg mx-auto flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B7280] dark:text-[#9EA6B8] tabular-nums">
              {selectedIds.length} {selectedIds.length === 1 ? 'order' : 'orders'}
            </p>
            <p className="font-display font-extrabold text-lg text-[#111827] dark:text-[#F3F4F8] tabular-nums leading-tight">
              {formatInr(estimatedBatchTotal, true)}
            </p>
          </div>

          <button
            type="button"
            disabled={!canSubmit}
            onClick={() => setConfirmOpen(true)}
            className="h-12 px-6 rounded-xl bg-[#0EA55B] hover:bg-[#0B8F4E] disabled:bg-[#9CA3AF] disabled:cursor-not-allowed text-white font-display font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            {submitting ? 'Placing...' : 'Place Bulk Order'}
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm bulk order?"
        description={`Submit this cart across ${selectedIds.length} selected ${selectedIds.length === 1 ? 'account' : 'accounts'} to ${selectedAddress?.label ?? 'your address'}?`}
        confirmLabel="Submit Orders"
        loading={submitting}
        onConfirm={async () => {
          setConfirmOpen(false);
          await onSubmitBulkOrder(selectedIds, paymentMethod);
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
