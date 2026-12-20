import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center px-6 py-12">
      <div className="w-16 h-16 rounded-full bg-[#F2EDFF] dark:bg-[#271F45] border border-[#E5DCFF] dark:border-[#3A2E66] flex items-center justify-center text-[#7C4DFF] dark:text-[#B399FF] mb-4">
        <Icon className="w-7 h-7" strokeWidth={1.8} />
      </div>
      <h2 className="font-display font-bold text-lg text-[#111827] dark:text-[#F3F4F8]">
        {title}
      </h2>
      <p className="mt-1.5 text-sm text-[#6B7280] dark:text-[#9EA6B8] max-w-xs leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
