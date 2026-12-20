import { Utensils } from 'lucide-react';
import { useState } from 'react';

interface FoodImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function FoodImage({ src, alt, className = '' }: FoodImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#F4F5F9] dark:bg-[#181C26] text-[#9CA3AF] dark:text-[#6C7489] ${className}`}
      >
        <Utensils className="w-6 h-6" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover bg-[#F4F5F9] dark:bg-[#181C26] ${className}`}
    />
  );
}
