import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  RefreshCw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { openExternalUrl } from '../services/telegram';
import type { PaymentSession } from '../types';
import { formatInr } from '../utils/format';

interface PaymentScreenProps {
  session: PaymentSession;
  refreshing: boolean;
  onRefreshStatus: () => void;
  onGoToOrders: () => void;
  onBackToCart: () => void;
}

export function PaymentScreen({
  session,
  refreshing,
  onRefreshStatus,
  onGoToOrders,
  onBackToCart,
}: PaymentScreenProps) {
  const renderStatusHeader = () => {
    if (session.status === 'SUCCESS') {
      return {
        icon: CheckCircle2,
        tone: 'bg-[#E8F8F0] dark:bg-[#132E22] text-[#0EA55B]',
        title: 'Payment Verified',
      };
    }
    if (session.status === 'FAILED') {
      return {
        icon: XCircle,
        tone: 'bg-[#FEF2F2] dark:bg-[#2C1616] text-[#DC2626] dark:text-[#F87171]',
        title: 'Payment Failed',
      };
    }
    if (session.status === 'UNAVAILABLE') {
      return {
        icon: ShieldAlert,
        tone: 'bg-[#F2EDFF] dark:bg-[#271F45] text-[#7C4DFF] dark:text-[#B399FF]',
        title: 'Payment Provider Unavailable',
      };
    }
    return {
      icon: Clock,
      tone: 'bg-[#FEF3C7] dark:bg-[#2D2411] text-[#D97706] dark:text-[#FBBF24]',
      title: 'Payment Pending',
    };
  };

  const { icon: StatusIcon, tone, title } = renderStatusHeader();

  return (
    <div className="space-y-4 pb-28 max-w-md mx-auto pt-2">
      <div className="rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720] p-6 text-center space-y-4">
        <div className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center ${tone}`}>
          <StatusIcon className="w-8 h-8" strokeWidth={1.8} />
        </div>

        <div>
          <h2 className="font-display font-bold text-xl text-[#111827] dark:text-[#F3F4F8]">
            {title}
          </h2>
          <p className="text-sm text-[#6B7280] dark:text-[#9EA6B8] mt-1.5 leading-relaxed">
            {session.message}
          </p>
        </div>

        <div className="py-3 px-4 rounded-xl bg-[#F4F5F9] dark:bg-[#181C26] flex items-center justify-between text-sm">
          <span className="text-[#6B7280] dark:text-[#9EA6B8]">Amount</span>
          <span className="font-display font-bold text-[#111827] dark:text-[#F3F4F8] tabular-nums">
            {formatInr(session.amount, true)}
          </span>
        </div>

        {session.referenceId && (
          <div className="flex items-center justify-between text-xs text-[#6B7280] dark:text-[#9EA6B8] px-1">
            <span>Reference ID</span>
            <span className="font-mono tabular-nums text-[#111827] dark:text-[#F3F4F8]">
              {session.referenceId}
            </span>
          </div>
        )}

        {/* Render real payment QR ONLY if supplied directly by authorized payment provider */}
        {session.qrImageUrl && session.status === 'PENDING' && (
          <div className="pt-2 space-y-2">
            <img
              src={session.qrImageUrl}
              alt="Payment QR code from authorized provider"
              referrerPolicy="no-referrer"
              className="w-56 h-56 mx-auto rounded-xl border border-[#E8EAF0] dark:border-[#252A38] bg-white p-2 object-contain"
            />
            <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8]">
              Scan with your UPI app. Verification updates automatically from {session.providerName ?? 'the payment provider'}.
            </p>
          </div>
        )}

        {session.qrPayload && !session.qrImageUrl && session.status === 'PENDING' && (
          <div className="p-3 rounded-xl border border-[#E8EAF0] dark:border-[#252A38] text-left">
            <p className="text-[11px] font-semibold text-[#6B7280] dark:text-[#9EA6B8] mb-1">
              Payment Payload
            </p>
            <p className="font-mono text-[11px] break-all text-[#111827] dark:text-[#F3F4F8]">
              {session.qrPayload}
            </p>
          </div>
        )}

        {session.upiIntentUrl && session.status === 'PENDING' && (
          <button
            type="button"
            onClick={() => openExternalUrl(session.upiIntentUrl!)}
            className="w-full h-11 rounded-xl bg-[#7C4DFF] hover:bg-[#6A3BF0] text-white font-display font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            Open UPI App
            <ExternalLink className="w-4 h-4" />
          </button>
        )}

        {session.status === 'UNAVAILABLE' && (
          <div className="p-3.5 rounded-xl bg-[#FAF9FF] dark:bg-[#1B182C] border border-[#E5DCFF] dark:border-[#3A2E66] text-left flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-[#7C4DFF] shrink-0 mt-0.5" />
            <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] leading-relaxed">
              No fake QR code was generated and no charge was simulated. Configure{' '}
              <span className="font-mono text-[#111827] dark:text-[#F3F4F8]">VITE_API_BASE_URL</span>{' '}
              and your authorized payment provider webhook on your Python Render backend to activate live payments.
            </p>
          </div>
        )}

        <div className="pt-2 space-y-2.5">
          {session.status !== 'SUCCESS' && session.status !== 'UNAVAILABLE' && (
            <button
              type="button"
              disabled={refreshing}
              onClick={onRefreshStatus}
              className="w-full h-11 rounded-xl bg-[#0EA55B] hover:bg-[#0B8F4E] disabled:opacity-60 text-white font-display font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Verifying...' : 'Check Payment Status'}
            </button>
          )}

          {session.status === 'SUCCESS' ? (
            <button
              type="button"
              onClick={onGoToOrders}
              className="w-full h-11 rounded-xl bg-[#0EA55B] hover:bg-[#0B8F4E] text-white font-display font-semibold text-sm cursor-pointer"
            >
              Track Order
            </button>
          ) : (
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={onBackToCart}
                className="flex-1 h-11 rounded-xl border border-[#E8EAF0] dark:border-[#252A38] text-sm font-semibold text-[#111827] dark:text-[#F3F4F8] hover:bg-[#F4F5F9] dark:hover:bg-[#181C26] cursor-pointer"
              >
                Back to Cart
              </button>
              <button
                type="button"
                onClick={onGoToOrders}
                className="flex-1 h-11 rounded-xl border border-[#E8EAF0] dark:border-[#252A38] text-sm font-semibold text-[#7C4DFF] dark:text-[#C5B3FF] hover:bg-[#FAF9FF] dark:hover:bg-[#1E1A33] cursor-pointer"
              >
                View Orders
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
