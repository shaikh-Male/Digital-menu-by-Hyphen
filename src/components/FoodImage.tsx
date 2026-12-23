import { useState } from 'react';
import { Flame } from 'lucide-react';

interface FoodImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackClassName?: string;
}

export function FoodImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackClassName = 'bg-surface-container text-on-surface-variant',
}: FoodImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 p-4 text-center ${fallbackClassName}`}
      >
        <Flame className="w-8 h-8 opacity-60" aria-hidden="true" />
        <span className="font-title text-sm font-semibold opacity-80">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
