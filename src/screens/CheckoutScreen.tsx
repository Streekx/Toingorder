import {
  Check,
  CreditCard,
  MapPin,
  Pencil,
  ShieldCheck,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DietaryMark } from '../components/DietaryMark';
import { API_CONFIG } from '../config/api';
import type { Address, BillSummary, CartItem, Restaurant } from '../types';
import { formatInr } from '../utils/format';

interface CheckoutScreenProps {
  items: CartItem[];
  restaurant: Restaurant | null;
  bill: BillSummary;
  selectedAddress: Address | null;
  cookingRequest: string;
  submitting: boolean;
  onOpenAddresses: () => void;
  onPlaceOrder: (paymentMethod: string) => void;
}

const PAYMENT_METHODS = [
  {
    id: 'upi',
    label: 'UPI / QR Code',
    description: API_CONFIG.paymentProviderName
      ? `Processed via ${API_CONFIG.paymentProviderName}`
      : 'Authorized provider QR or UPI intent returned by backend',
    icon: Smartphone,
  },
  {
    id: 'card',
    label: 'Card / Netbanking',
    description: 'Redirect or checkout handled by the authorized payment provider',
    icon: CreditCard,
  },
  {
    id: 'cod',
    label: 'Pay on Delivery',
    description: 'Available only when supported for your selected restaurant',
    icon: Wallet,
  },
];

export function CheckoutScreen({
  items,
  restaurant,
  bill,
  selectedAddress,
  cookingRequest,
  submitting,
  onOpenAddresses,
  onPlaceOrder,
}: CheckoutScreenProps) {
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const canSubmit = Boolean(selectedAddress) && items.length > 0 && !submitting;

  return (
    <div className="space-y-4 pb-36 max-w-2xl mx-auto">
      {/* Delivery Address Card */}
      <section className="rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#F2EDFF] dark:bg-[#271F45] text-[#7C4DFF] dark:text-[#B399FF] flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B7280] dark:text-[#9EA6B8]">
                Delivery Address
              </p>
              {selectedAddress ? (
                <>
                  <p className="font-display font-bold text-sm text-[#111827] dark:text-[#F3F4F8] mt-0.5">
                    {selectedAddress.label} · {selectedAddress.recipientName}
                  </p>
                  <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] mt-0.5 leading-relaxed">
                    {selectedAddress.line1}
                    {selectedAddress.landmark ? `, ${selectedAddress.landmark}` : ''},{' '}
                    {selectedAddress.city} - {selectedAddress.pincode}
                  </p>
                  <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] mt-0.5 tabular-nums">
                    {selectedAddress.phone}
                  </p>
                </>
              ) : (
                <p className="text-sm font-medium text-[#DC2626] dark:text-[#F87171] mt-1">
                  Please select a delivery address before placing your order.
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenAddresses}
            className="h-9 px-3 rounded-xl border border-[#E8EAF0] dark:border-[#252A38] text-xs font-semibold text-[#7C4DFF] dark:text-[#C5B3FF] flex items-center gap-1 shrink-0 cursor-pointer hover:bg-[#FAF9FF] dark:hover:bg-[#1E1A33]"
          >
            <Pencil className="w-3.5 h-3.5" />
            {selectedAddress ? 'Change' : 'Select'}
          </button>
        </div>
      </section>

      {/* Order Summary Card */}
      <section className="rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-sm text-[#111827] dark:text-[#F3F4F8]">
            Order Summary
          </h2>
          <span className="text-xs text-[#6B7280] dark:text-[#9EA6B8]">
            {restaurant?.name ?? items[0]?.food.restaurantName}
          </span>
        </div>

        <div className="divide-y divide-[#F0F1F5] dark:divide-[#202430]">
          {items.map((item) => (
            <div key={item.cartItemKey} className="py-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <DietaryMark type={item.food.dietary} />
                <div className="min-w-0">
                  <p className="text-sm text-[#111827] dark:text-[#F3F4F8] truncate">
                    <span className="font-semibold tabular-nums">{item.quantity}×</span>{' '}
                    {item.food.name}
                  </p>
                  {item.optionsSummary && (
                    <p className="text-[11px] text-[#6B7280] dark:text-[#9EA6B8] truncate">
                      {item.optionsSummary}
                    </p>
                  )}
                </div>
              </div>
              <span className="text-sm font-semibold text-[#111827] dark:text-[#F3F4F8] tabular-nums shrink-0">
                {formatInr(item.unitPriceWithOptions * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        {cookingRequest && (
          <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] pt-2 border-t border-[#F0F1F5] dark:border-[#202430]">
            Cooking note: {cookingRequest}
          </p>
        )}

        <div className="pt-3 border-t border-dashed border-[#D1D5DB] dark:border-[#374151] flex items-center justify-between text-sm">
          <span className="font-display font-bold text-[#111827] dark:text-[#F3F4F8]">
            Final Amount
          </span>
          <span className="font-display font-bold text-[#111827] dark:text-[#F3F4F8] tabular-nums">
            {formatInr(bill.total, true)}
          </span>
        </div>
      </section>

      {/* Payment Method Selection */}
      <section className="rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] p-4 space-y-3">
        <h2 className="font-display font-bold text-sm text-[#111827] dark:text-[#F3F4F8]">
          Payment Method
        </h2>

        <div className="space-y-2.5">
          {PAYMENT_METHODS.map(({ id, label, description, icon: Icon }) => {
            const selected = paymentMethod === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setPaymentMethod(id)}
                className={`w-full p-3.5 rounded-xl border flex items-start gap-3 text-left transition-colors cursor-pointer ${
                  selected
                    ? 'border-[#7C4DFF] bg-[#F7F4FF] dark:bg-[#1E1A33]'
                    : 'border-[#E8EAF0] dark:border-[#252A38] hover:border-[#D4C7FF]'
                }`}
              >
                <span
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    selected
                      ? 'bg-[#7C4DFF] text-white'
                      : 'bg-[#F4F5F9] dark:bg-[#181C26] text-[#6B7280]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display font-semibold text-sm text-[#111827] dark:text-[#F3F4F8]">
                    {label}
                  </p>
                  <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] mt-0.5 leading-snug">
                    {description}
                  </p>
                </div>
                <span
                  className={`w-5 h-5 mt-1 rounded-full border flex items-center justify-center shrink-0 ${
                    selected
                      ? 'bg-[#7C4DFF] border-[#7C4DFF] text-white'
                      : 'border-[#D1D5DB] dark:border-[#4B5563]'
                  }`}
                >
                  {selected && <Check className="w-3 h-3" strokeWidth={3} />}
                </span>
              </button>
            );
          })}
        </div>

        <p className="flex items-start gap-2 text-[11px] text-[#6B7280] dark:text-[#9EA6B8] pt-1">
          <ShieldCheck className="w-4 h-4 text-[#0EA55B] shrink-0 mt-0.5" />
          <span>
            Payment credentials and QR payloads are generated solely by your backend and authorized payment provider.
          </span>
        </p>
      </section>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-[64px] left-0 right-0 z-30 p-3.5 bg-white/95 dark:bg-[#0F1117]/95 backdrop-blur-md border-t border-[#E8EAF0] dark:border-[#252A38]">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B7280] dark:text-[#9EA6B8]">
              Payable
            </p>
            <p className="font-display font-extrabold text-lg text-[#111827] dark:text-[#F3F4F8] tabular-nums leading-tight">
              {formatInr(bill.total, true)}
            </p>
          </div>

          <button
            type="button"
            disabled={!canSubmit}
            onClick={() => setConfirmOpen(true)}
            className="h-12 px-7 rounded-xl bg-[#0EA55B] hover:bg-[#0B8F4E] disabled:bg-[#9CA3AF] disabled:cursor-not-allowed text-white font-display font-bold text-sm transition-colors cursor-pointer"
          >
            {submitting ? 'Submitting...' : 'Place Order'}
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm your order"
        description={`Submit order for ${formatInr(bill.total, true)} to ${selectedAddress?.label ?? 'your address'} using ${paymentMethod.toUpperCase()}?`}
        confirmLabel="Confirm & Place Order"
        loading={submitting}
        onConfirm={() => {
          setConfirmOpen(false);
          onPlaceOrder(paymentMethod);
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
