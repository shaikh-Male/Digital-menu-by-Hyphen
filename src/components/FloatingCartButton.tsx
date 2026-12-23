import { useEffect, useRef, useState } from 'react';
import { ShoppingBag } from 'lucide-react';

interface FloatingCartButtonProps {
  count: number;
  onClick: () => void;
}

export function FloatingCartButton({ count, onClick }: FloatingCartButtonProps) {
  const prevCountRef = useRef<number>(count);
  const [animClass, setAnimClass] = useState<'animate-cart-pop' | 'animate-cart-bump' | ''>(
    count > 0 ? 'animate-cart-pop' : ''
  );

  useEffect(() => {
    const prev = prevCountRef.current;
    if (count > 0 && prev === 0) {
      setAnimClass('animate-cart-pop');
    } else if (count > prev) {
      setAnimClass('');
      const frame = window.requestAnimationFrame(() => {
        setAnimClass('animate-cart-bump');
      });
      prevCountRef.current = count;
      return () => window.cancelAnimationFrame(frame);
    }
    prevCountRef.current = count;
  }, [count]);

  if (count <= 0) return null;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Open order with ${count} ${count === 1 ? 'item' : 'items'}`}
      className={`fixed right-3 sm:right-5 top-1/2 -translate-y-1/2 z-40 w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-primary text-on-primary shadow-[0_10px_28px_rgba(112,0,3,0.38)] ring-2 ring-surface-container-lowest flex items-center justify-center hover:bg-primary-container transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${animClass}`}
    >
      <ShoppingBag className="w-5 h-5 sm:w-[22px] sm:h-[22px]" aria-hidden="true" />
      <span
        aria-live="polite"
        className="absolute -top-1 -right-1 min-w-[22px] h-[22px] px-1.5 rounded-full bg-on-surface text-surface text-[11px] font-bold flex items-center justify-center tabular-nums ring-2 ring-surface-container-lowest shadow-sm"
      >
        {count}
      </span>
    </button>
  );
}
