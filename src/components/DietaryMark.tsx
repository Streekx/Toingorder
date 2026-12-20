import type { DietaryType } from '../types';

interface DietaryMarkProps {
  type: DietaryType;
  className?: string;
}

export function DietaryMark({ type, className = '' }: DietaryMarkProps) {
  const borderClass =
    type === 'veg'
      ? 'border-[#0EA55B]'
      : type === 'egg'
        ? 'border-[#D97706]'
        : 'border-[#DC2626]';
  const fillClass =
    type === 'veg'
      ? 'bg-[#0EA55B]'
      : type === 'egg'
        ? 'bg-[#D97706]'
        : 'bg-[#DC2626]';
  const label = type === 'veg' ? 'Vegetarian' : type === 'egg' ? 'Contains egg' : 'Non-vegetarian';

  return (
    <span
      title={label}
      aria-label={label}
      className={`inline-flex items-center justify-center w-4 h-4 rounded-[4px] border-[1.5px] shrink-0 ${borderClass} ${className}`}
    >
      <span className={`w-2 h-2 rounded-full ${fillClass}`} />
    </span>
  );
}
