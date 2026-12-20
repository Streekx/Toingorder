import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  ReceiptText,
  RefreshCw,
  RotateCcw,
  ShoppingBag,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DietaryMark } from '../components/DietaryMark';
import { EmptyState } from '../components/EmptyState';
import type { OrderRecord, Restaurant } from '../types';
import { formatInr, formatOrderDate } from '../utils/format';

interface OrdersScreenProps {
  orders: OrderRecord[];
  loading: boolean;
  error: string | null;
  restaurants: Restaurant[];
  onRefresh: () => void;
  onCancelOrder: (orderId: string) => void;
  onReorder: (order: OrderRecord) => void;
  onBrowseRestaurants: () => void;
}

const ACTIVE_STATUSES = new Set([
  'PLACED',
  'CONFIRMED',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'PAYMENT_PENDING',
]);

export function OrdersScreen({
  orders,
  loading,
  error,
  restaurants,
  onRefresh,
  onCancelOrder,
  onReorder,
  onBrowseRestaurants,
}: OrdersScreenProps) {
  const [tab, setTab] = useState<'current' | 'previous'>('current');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);

  const currentOrders = orders.filter((o) => ACTIVE_STATUSES.has(o.status));
  const previousOrders = orders.filter((o) => !ACTIVE_STATUSES.has(o.status));
  const visibleOrders = tab === 'current' ? currentOrders : previousOrders;

  const canReorderOrder = (order: OrderRecord): boolean => {
    const rest = restaurants.find((r) => r.id === order.restaurantId);
    if (!rest || !rest.isOpen) return false;
    return order.items.every((ordered) =>
      rest.menu.some((m) => m.id === ordered.foodId && m.available)
    );
  };

  const getStatusLabel = (status: OrderRecord['status']) => {
    switch (status) {
      case 'PLACED':
        return { text: 'Order Placed', color: 'text-[#7C4DFF]' };
      case 'CONFIRMED':
        return { text: 'Confirmed', color: 'text-[#7C4DFF]' };
      case 'PREPARING':
        return { text: 'Preparing', color: 'text-[#D97706]' };
      case 'OUT_FOR_DELIVERY':
        return { text: 'Out for Delivery', color: 'text-[#0EA55B]' };
      case 'DELIVERED':
        return { text: 'Delivered', color: 'text-[#0EA55B]' };
      case 'CANCELLED':
        return { text: 'Cancelled', color: 'text-[#DC2626]' };
      case 'PAYMENT_PENDING':
        return { text: 'Payment Pending', color: 'text-[#D97706]' };
      case 'PAYMENT_FAILED':
        return { text: 'Payment Failed', color: 'text-[#DC2626]' };
    }
  };

  return (
    <div className="space-y-5 pb-28 max-w-2xl mx-auto">
      {/* Segmented Control matching Screenshot 4 */}
      <div className="p-1 rounded-2xl bg-[#F0F2F7] dark:bg-[#181C26] grid grid-cols-2 gap-1">
        <button
          type="button"
          onClick={() => setTab('current')}
          className={`h-10 rounded-xl text-xs font-display font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            tab === 'current'
              ? 'bg-white dark:bg-[#252A38] text-[#111827] dark:text-[#F3F4F8] shadow-xs'
              : 'text-[#6B7280] dark:text-[#9EA6B8]'
          }`}
        >
          <ReceiptText className="w-4 h-4 text-[#7C4DFF]" />
          <span>Current</span>
          <span className="tabular-nums text-[11px] opacity-70">{currentOrders.length}</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('previous')}
          className={`h-10 rounded-xl text-xs font-display font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            tab === 'previous'
              ? 'bg-white dark:bg-[#252A38] text-[#111827] dark:text-[#F3F4F8] shadow-xs'
              : 'text-[#6B7280] dark:text-[#9EA6B8]'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Previous</span>
          <span className="tabular-nums text-[11px] opacity-70">{previousOrders.length}</span>
        </button>
      </div>

      {loading ? (
        <div className="space-y-3" aria-busy="true">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-32 rounded-2xl bg-[#F4F5F9] dark:bg-[#181C26] border border-[#E8EAF0] dark:border-[#252A38] animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={XCircle}
          title="Unable to Load Orders"
          description={error}
          action={
            <button
              type="button"
              onClick={onRefresh}
              className="h-10 px-5 rounded-full border border-[#E8EAF0] dark:border-[#252A38] bg-[#F4F5F9] dark:bg-[#181C26] text-sm font-semibold text-[#111827] dark:text-[#F3F4F8] inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 text-[#7C4DFF]" />
              Retry
            </button>
          }
        />
      ) : visibleOrders.length === 0 ? (
        <div className="pt-6">
          <EmptyState
            icon={ShoppingBag}
            title="No Orders Found"
            description={
              tab === 'current'
                ? 'This account has no active orders yet.'
                : 'Completed or cancelled orders will appear here.'
            }
            action={
              <div className="flex flex-col sm:flex-row items-center gap-2.5">
                <button
                  type="button"
                  onClick={onRefresh}
                  className="h-10 px-5 rounded-full border border-[#E8EAF0] dark:border-[#252A38] bg-[#F4F5F9] dark:bg-[#181C26] text-xs font-display font-bold text-[#111827] dark:text-[#F3F4F8] inline-flex items-center gap-2 hover:bg-[#E8EAF0] dark:hover:bg-[#252A38] transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#7C4DFF]" />
                  Refresh
                </button>
                <button
                  type="button"
                  onClick={onBrowseRestaurants}
                  className="h-10 px-5 rounded-full text-xs font-display font-semibold text-[#7C4DFF] dark:text-[#B399FF] hover:bg-[#F2EDFF] dark:hover:bg-[#271F45] transition-colors cursor-pointer"
                >
                  Explore Menu
                </button>
              </div>
            }
          />
        </div>
      ) : (
        <div className="space-y-3">
          {visibleOrders.map((order) => {
            const expanded = expandedId === order.id;
            const statusMeta = getStatusLabel(order.status);
            const reorderAllowed = canReorderOrder(order);

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-[15px] text-[#111827] dark:text-[#F3F4F8] truncate">
                      {order.restaurantName}
                    </h3>
                    <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] mt-0.5 tabular-nums">
                      {order.restaurantLocality} · {formatOrderDate(order.createdAt)}
                    </p>
                  </div>
                  <span className={`text-xs font-bold shrink-0 ${statusMeta.color}`}>
                    {statusMeta.text}
                  </span>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-[#F0F1F5] dark:border-[#202430]">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${order.id}-${item.foodId}-${idx}`}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <DietaryMark type={item.dietary} />
                        <span className="text-[#374151] dark:text-[#D1D5DB] truncate">
                          <span className="font-semibold tabular-nums">{item.quantity}×</span>{' '}
                          {item.name}
                        </span>
                      </div>
                      <span className="text-[#111827] dark:text-[#F3F4F8] font-medium tabular-nums shrink-0">
                        {formatInr(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-2.5 border-t border-[#F0F1F5] dark:border-[#202430] flex items-center justify-between gap-3">
                  <span className="font-display font-bold text-sm text-[#111827] dark:text-[#F3F4F8] tabular-nums">
                    Total {formatInr(order.bill.total, true)}
                  </span>

                  <div className="flex items-center gap-2">
                    {order.canCancel && (
                      <button
                        type="button"
                        onClick={() => setCancelTargetId(order.id)}
                        className="h-8 px-3 rounded-lg border border-[#FECACA] dark:border-[#5C2626] text-xs font-semibold text-[#DC2626] dark:text-[#FCA5A5] cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}

                    {reorderAllowed && (
                      <button
                        type="button"
                        onClick={() => onReorder(order)}
                        className="h-8 px-3 rounded-lg bg-[#E8F8F0] dark:bg-[#132E22] text-[#0EA55B] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reorder
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : order.id)}
                      className="h-8 px-2.5 rounded-lg bg-[#F4F5F9] dark:bg-[#181C26] text-xs font-medium text-[#374151] dark:text-[#D1D5DB] inline-flex items-center gap-1 cursor-pointer"
                    >
                      Details
                      {expanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expandable Tracking Timeline */}
                {expanded && (
                  <div className="pt-3 border-t border-dashed border-[#D1D5DB] dark:border-[#374151] space-y-3 animate-fade-fast">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B7280] dark:text-[#9EA6B8]">
                      Tracking Timeline
                    </p>
                    <ol className="space-y-2.5">
                      {order.timeline.map((step, i) => (
                        <li key={`${step.label}-${i}`} className="flex items-start gap-2.5">
                          {step.completed ? (
                            <CheckCircle2 className="w-4 h-4 text-[#0EA55B] shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="w-4 h-4 text-[#9CA3AF] shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#111827] dark:text-[#F3F4F8]">
                              {step.label}
                            </p>
                            <p className="text-[11px] text-[#6B7280] dark:text-[#9EA6B8]">
                              {step.description}
                              {step.timestamp ? ` · ${step.timestamp}` : ''}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTargetId)}
        title="Cancel this order?"
        description="Cancellation is processed by the backend and only succeeds if the restaurant has not started preparing your order."
        confirmLabel="Cancel Order"
        destructive
        onConfirm={() => {
          if (cancelTargetId) onCancelOrder(cancelTargetId);
          setCancelTargetId(null);
        }}
        onCancel={() => setCancelTargetId(null)}
      />
    </div>
  );
}
