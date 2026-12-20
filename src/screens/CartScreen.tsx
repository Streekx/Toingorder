import {
  ChevronRight,
  MapPin,
  Minus,
  Plus,
  Receipt,
  ShoppingCart,
  Ticket,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DietaryMark } from '../components/DietaryMark';
import { EmptyState } from '../components/EmptyState';
import { FoodImage } from '../components/FoodImage';
import type { Address, BillSummary, CartItem, CouponOffer, Restaurant } from '../types';
import { formatInr } from '../utils/format';

interface CartScreenProps {
  items: CartItem[];
  restaurant: Restaurant | null;
  coupons: CouponOffer[];
  bill: BillSummary;
  selectedAddress: Address | null;
  appliedCoupon: CouponOffer | null;
  cookingRequest: string;
  onChangeCookingRequest: (text: string) => void;
  onApplyCoupon: (coupon: CouponOffer | null) => void;
  onUpdateQuantity: (cartItemKey: string, delta: number) => void;
  onRemoveItem: (cartItemKey: string) => void;
  onClearCart: () => void;
  onOpenAddresses: () => void;
  onContinueShopping: () => void;
  onProceedToCheckout: () => void;
}

export function CartScreen({
  items,
  restaurant,
  coupons,
  bill,
  selectedAddress,
  appliedCoupon,
  cookingRequest,
  onChangeCookingRequest,
  onApplyCoupon,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onOpenAddresses,
  onContinueShopping,
  onProceedToCheckout,
}: CartScreenProps) {
  const [showRequestInput, setShowRequestInput] = useState(Boolean(cookingRequest));
  const [showCoupons, setShowCoupons] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const totalItemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="pb-28 pt-6">
        <EmptyState
          icon={ShoppingCart}
          title="Your Cart is Empty"
          description="Browse restaurants and add your favorite dishes to start an order."
          action={
            <button
              type="button"
              onClick={onContinueShopping}
              className="h-11 px-6 rounded-xl bg-[#7C4DFF] hover:bg-[#6A3BF0] text-white font-display font-semibold text-sm transition-colors cursor-pointer"
            >
              Browse Restaurants
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-36 max-w-2xl mx-auto">
      {/* Delivery Address Selector matching Screenshot 1 */}
      <button
        type="button"
        onClick={onOpenAddresses}
        className="w-full flex items-center gap-3 p-4 rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] hover:border-[#D4C7FF] dark:hover:border-[#4D3E85] transition-colors text-left cursor-pointer"
      >
        <span className="w-9 h-9 rounded-xl bg-[#F2EDFF] dark:bg-[#271F45] text-[#7C4DFF] dark:text-[#B399FF] flex items-center justify-center shrink-0">
          <MapPin className="w-5 h-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display font-bold text-sm text-[#111827] dark:text-[#F3F4F8] truncate">
            {selectedAddress ? `Deliver to ${selectedAddress.label}` : 'Select Delivery Address'}
          </p>
          <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] truncate mt-0.5">
            {selectedAddress
              ? `${selectedAddress.line1}, ${selectedAddress.city} · ${selectedAddress.pincode}`
              : 'Pick a saved address or add one to proceed'}
          </p>
        </div>
        <ChevronRight className="w-4 h-4 text-[#9CA3AF] shrink-0" />
      </button>

      {/* Your Order Section Header */}
      <div className="flex items-center justify-between pt-1">
        <h2 className="font-display font-bold text-[15px] text-[#111827] dark:text-[#F3F4F8]">
          Your Order
        </h2>
        <span className="text-xs font-medium text-[#6B7280] dark:text-[#9EA6B8] tabular-nums">
          {totalItemCount} {totalItemCount === 1 ? 'item' : 'items'} · {formatInr(bill.itemTotal)}
        </span>
      </div>

      {/* Restaurant & Items Card matching Screenshot 1 */}
      <div className="rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] p-4 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <FoodImage
              src={restaurant?.coverImage ?? items[0].food.image}
              alt={restaurant?.name ?? items[0].food.restaurantName}
              className="w-11 h-11 rounded-full shrink-0 border border-[#E8EAF0] dark:border-[#252A38]"
            />
            <div className="min-w-0">
              <h3 className="font-display font-bold text-[15px] text-[#111827] dark:text-[#F3F4F8] truncate">
                {restaurant?.name ?? items[0].food.restaurantName}
              </h3>
              <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] truncate tabular-nums">
                {restaurant
                  ? `${restaurant.locality} · ${restaurant.deliveryTimeLabel}`
                  : 'Delivery estimate updated at checkout'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            aria-label="Clear cart"
            className="w-9 h-9 rounded-xl bg-[#FEF2F2] dark:bg-[#2C1616] text-[#EF4444] flex items-center justify-center hover:bg-[#FEE2E2] dark:hover:bg-[#3A1D1D] shrink-0 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        <div className="divide-y divide-[#F0F1F5] dark:divide-[#202430]">
          {items.map((item) => (
            <div key={item.cartItemKey} className="py-3 first:pt-1 flex items-start gap-3">
              <DietaryMark type={item.food.dietary} className="mt-1" />

              <div className="min-w-0 flex-1">
                <p className="font-display font-semibold text-sm text-[#111827] dark:text-[#F3F4F8]">
                  {item.food.name}
                </p>
                {item.optionsSummary && (
                  <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] mt-0.5">
                    {item.optionsSummary}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => onRemoveItem(item.cartItemKey)}
                  className="text-[11px] font-medium text-[#9CA3AF] hover:text-[#DC2626] mt-1 cursor-pointer"
                >
                  Remove
                </button>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="h-8 px-1 rounded-lg bg-[#0EA55B] text-white flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`Decrease quantity of ${item.food.name}`}
                    onClick={() => onUpdateQuantity(item.cartItemKey, -1)}
                    className="w-6 h-6 flex items-center justify-center cursor-pointer"
                  >
                    {item.quantity === 1 ? (
                      <Trash2 className="w-3.5 h-3.5" />
                    ) : (
                      <Minus className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <span className="min-w-[14px] text-center font-display font-bold text-xs tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase quantity of ${item.food.name}`}
                    onClick={() => onUpdateQuantity(item.cartItemKey, 1)}
                    className="w-6 h-6 flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <span className="min-w-[52px] text-right font-display font-bold text-sm text-[#111827] dark:text-[#F3F4F8] tabular-nums">
                  {formatInr(item.unitPriceWithOptions * item.quantity)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Cooking Request */}
        <div className="pt-2 border-t border-[#F0F1F5] dark:border-[#202430]">
          {!showRequestInput ? (
            <button
              type="button"
              onClick={() => setShowRequestInput(true)}
              className="flex items-center gap-2 text-xs font-semibold text-[#7C4DFF] dark:text-[#B399FF] hover:underline cursor-pointer"
            >
              <Utensils className="w-3.5 h-3.5" />
              Add cooking request
            </button>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="cooking-request"
                  className="text-xs font-semibold text-[#7C4DFF] dark:text-[#B399FF] flex items-center gap-1.5"
                >
                  <Utensils className="w-3.5 h-3.5" />
                  Cooking request
                </label>
                <button
                  type="button"
                  onClick={() => {
                    onChangeCookingRequest('');
                    setShowRequestInput(false);
                  }}
                  className="text-[11px] text-[#6B7280] hover:text-[#111827] dark:hover:text-[#F3F4F8] cursor-pointer"
                >
                  Clear
                </button>
              </div>
              <input
                id="cooking-request"
                type="text"
                maxLength={140}
                value={cookingRequest}
                onChange={(e) => onChangeCookingRequest(e.target.value)}
                placeholder="e.g. Less spicy, extra napkins, no cutlery"
                className="w-full h-10 px-3 rounded-xl bg-[#F4F5F9] dark:bg-[#181C26] text-xs text-[#111827] dark:text-[#F3F4F8] outline-none border border-transparent focus:border-[#7C4DFF]"
              />
            </div>
          )}
        </div>
      </div>

      {/* Coupon Row matching Screenshot 1 */}
      <div className="rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] overflow-hidden">
        <button
          type="button"
          onClick={() => setShowCoupons((v) => !v)}
          className="w-full p-4 flex items-center gap-3 text-left hover:bg-[#FAF9FF] dark:hover:bg-[#181625] transition-colors cursor-pointer"
        >
          <span className="w-10 h-10 rounded-xl bg-[#F2EDFF] dark:bg-[#271F45] text-[#7C4DFF] dark:text-[#B399FF] flex items-center justify-center shrink-0">
            <Ticket className="w-5 h-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display font-bold text-sm text-[#111827] dark:text-[#F3F4F8]">
              {appliedCoupon ? `Applied: ${appliedCoupon.code}` : 'Apply coupon'}
            </p>
            <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8]">
              {appliedCoupon
                ? `Saving ${formatInr(bill.discount)} on this order`
                : 'See available offers for this order'}
            </p>
          </div>
          {appliedCoupon ? (
            <button
              type="button"
              aria-label="Remove coupon"
              onClick={(e) => {
                e.stopPropagation();
                onApplyCoupon(null);
              }}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B7280] hover:bg-[#F4F5F9] dark:hover:bg-[#252A38] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <ChevronRight className="w-4 h-4 text-[#9CA3AF] shrink-0" />
          )}
        </button>

        {showCoupons && (
          <div className="px-4 pb-4 space-y-2 border-t border-[#F0F1F5] dark:border-[#202430] pt-3">
            {coupons.length === 0 ? (
              <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] py-2 text-center">
                No coupons available from the backend for this order.
              </p>
            ) : (
              coupons.map((offer) => {
                const eligible = bill.itemTotal >= offer.minOrder;
                const isApplied = appliedCoupon?.code === offer.code;
                return (
                  <div
                    key={offer.code}
                    className="p-3 rounded-xl border border-[#E8EAF0] dark:border-[#252A38] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-display font-bold text-xs text-[#111827] dark:text-[#F3F4F8]">
                        {offer.code}
                      </p>
                      <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] mt-0.5">
                        {offer.title} · Min {formatInr(offer.minOrder)}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={!eligible && !isApplied}
                      onClick={() => {
                        onApplyCoupon(isApplied ? null : offer);
                        setShowCoupons(false);
                      }}
                      className={`h-8 px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        isApplied
                          ? 'bg-[#FEF2F2] text-[#DC2626]'
                          : 'bg-[#F2EDFF] dark:bg-[#271F45] text-[#7C4DFF] dark:text-[#C5B3FF]'
                      }`}
                    >
                      {isApplied ? 'Remove' : 'Apply'}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Bill Details Card matching Screenshot 1 */}
      <div className="rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-sm text-[#111827] dark:text-[#F3F4F8] flex items-center gap-2">
            <Receipt className="w-4 h-4 text-[#7C4DFF]" />
            Bill Details
          </h3>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between text-[#6B7280] dark:text-[#9EA6B8]">
            <span>Item Total</span>
            <span className="tabular-nums text-[#111827] dark:text-[#F3F4F8]">
              {formatInr(bill.itemTotal, true)}
            </span>
          </div>

          <div className="flex items-center justify-between text-[#6B7280] dark:text-[#9EA6B8]">
            <span>
              Delivery Fee
              {restaurant ? ` (${restaurant.distanceKm.toFixed(1)} km)` : ''}
            </span>
            <span className="tabular-nums">
              {bill.deliveryFee === null ? (
                <span className="text-xs">Calculated by backend</span>
              ) : appliedCoupon?.code === 'FREEDEL' && bill.discount > 0 ? (
                <span>
                  <span className="line-through mr-1.5">{formatInr(bill.deliveryFee)}</span>
                  <span className="font-semibold text-[#0EA55B]">FREE</span>
                </span>
              ) : (
                <span className="text-[#111827] dark:text-[#F3F4F8]">
                  {formatInr(bill.deliveryFee, true)}
                </span>
              )}
            </span>
          </div>

          <div className="flex items-center justify-between text-[#6B7280] dark:text-[#9EA6B8]">
            <span>Taxes & Charges</span>
            <span className="tabular-nums">
              {bill.taxes === null ? (
                <span className="text-xs">Calculated by backend</span>
              ) : (
                <span className="text-[#111827] dark:text-[#F3F4F8]">
                  {formatInr(bill.taxes, true)}
                </span>
              )}
            </span>
          </div>

          {bill.discount > 0 && appliedCoupon?.code !== 'FREEDEL' && (
            <div className="flex items-center justify-between text-[#0EA55B] font-medium">
              <span>Coupon Discount ({appliedCoupon?.code})</span>
              <span className="tabular-nums">-{formatInr(bill.discount, true)}</span>
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-dashed border-[#D1D5DB] dark:border-[#374151] flex items-center justify-between">
          <span className="font-display font-bold text-base text-[#111827] dark:text-[#F3F4F8]">
            To Pay
          </span>
          <span className="font-display font-bold text-base text-[#111827] dark:text-[#F3F4F8] tabular-nums">
            {formatInr(bill.total, true)}
          </span>
        </div>
      </div>

      {/* Continue Shopping Link */}
      <button
        type="button"
        onClick={onContinueShopping}
        className="w-full py-2 text-center text-xs font-semibold text-[#7C4DFF] dark:text-[#B399FF] hover:underline cursor-pointer"
      >
        + Add more items / Continue shopping
      </button>

      {/* Bottom Checkout Bar matching Screenshot 1 */}
      <div className="fixed bottom-[64px] left-0 right-0 z-30 p-3.5 bg-white/95 dark:bg-[#0F1117]/95 backdrop-blur-md border-t border-[#E8EAF0] dark:border-[#252A38]">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B7280] dark:text-[#9EA6B8]">
              Final Total
            </p>
            <p className="font-display font-extrabold text-lg text-[#111827] dark:text-[#F3F4F8] tabular-nums leading-tight">
              {formatInr(bill.total)}
            </p>
          </div>

          <button
            type="button"
            onClick={selectedAddress ? onProceedToCheckout : onOpenAddresses}
            className="h-12 px-6 rounded-xl bg-[#0EA55B] hover:bg-[#0B8F4E] active:scale-[0.99] text-white font-display font-bold text-sm flex items-center justify-center gap-2 transition-all whitespace-nowrap cursor-pointer"
          >
            {!selectedAddress && <MapPin className="w-4 h-4" />}
            <span>{selectedAddress ? 'Proceed to Checkout' : 'Select Address'}</span>
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear your cart?"
        description="This removes all items currently added from your cart."
        confirmLabel="Clear Cart"
        destructive
        onConfirm={() => {
          onClearCart();
          setConfirmClearOpen(false);
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}
