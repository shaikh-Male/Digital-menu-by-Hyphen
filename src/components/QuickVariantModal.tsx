import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Minus, Plus, X } from 'lucide-react';
import {
  FlavorOption,
  MenuItem,
  formatPKR,
  getItemUnitPrice,
} from '../data/menu';
import { FoodImage } from './FoodImage';

interface QuickVariantModalProps {
  item: MenuItem;
  onClose: () => void;
  onAddToOrder: (payload: {
    item: MenuItem;
    sizeId: string;
    sizeLabel: string;
    basePrice: number;
    flavor?: FlavorOption;
    quantity: number;
  }) => void;
  onOpenFullDetails: (itemId: string) => void;
}

export function QuickVariantModal({
  item,
  onClose,
  onAddToOrder,
  onOpenFullDetails,
}: QuickVariantModalProps) {
  const [selectedSizeId, setSelectedSizeId] = useState<string>(item.defaultSizeId);
  const [selectedFlavorId, setSelectedFlavorId] = useState<string | undefined>(
    item.defaultFlavorId ?? item.flavors?.[0]?.id
  );
  const [quantity, setQuantity] = useState<number>(1);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const selectedSize = useMemo(
    () => item.sizes.find((s) => s.id === selectedSizeId) ?? item.sizes[0],
    [item.sizes, selectedSizeId]
  );

  const selectedFlavor = useMemo(
    () => item.flavors?.find((f) => f.id === selectedFlavorId) ?? item.flavors?.[0],
    [item.flavors, selectedFlavorId]
  );

  const unitPrice = getItemUnitPrice(
    selectedSize.price,
    [],
    selectedFlavor?.priceDelta ?? 0
  );
  const totalPrice = unitPrice * quantity;

  const handleConfirm = () => {
    onAddToOrder({
      item,
      sizeId: selectedSize.id,
      sizeLabel: selectedSize.label,
      basePrice: selectedSize.price,
      flavor: selectedFlavor,
      quantity,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-variant-title"
    >
      {/* Dimmed backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px] animate-modal-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Bottom sheet on mobile, compact centered modal on desktop */}
      <div className="relative z-10 w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-surface-container-lowest border border-outline-variant/80 shadow-[0_24px_60px_rgba(0,0,0,0.28)] flex flex-col max-h-[88dvh] overflow-hidden animate-modal-sheet">
        {/* Mobile drag handle indicator */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <span className="w-10 h-1 rounded-full bg-outline-variant" aria-hidden="true" />
        </div>

        {/* Item Header */}
        <div className="px-4 sm:px-5 pt-3 sm:pt-4 pb-3 flex items-start gap-3.5 border-b border-outline-variant/60">
          <div className="w-16 h-16 rounded-xl overflow-hidden bg-surface-container-low shrink-0">
            <FoodImage
              src={item.image}
              alt={item.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex-1 min-w-0">
            <h2
              id="quick-variant-title"
              className="font-title text-[16px] sm:text-[17px] font-bold text-on-surface leading-snug truncate"
            >
              {item.name}
            </h2>
            <p className="font-label text-[12px] text-on-surface-variant mt-0.5 truncate">
              {item.category} · {item.prepMinutes}
            </p>
            {item.dealSummary && (
              <p className="font-label text-[11px] text-primary font-medium mt-0.5 truncate">
                {item.dealSummary}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close options"
            className="w-9 h-9 -mr-1 rounded-full bg-surface text-on-surface-variant hover:text-on-surface hover:bg-surface-container flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-primary"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable options body */}
        <div className="px-4 sm:px-5 py-4 flex flex-col gap-4 overflow-y-auto">
          {/* Size / Variant selector */}
          <div>
            <div className="flex items-baseline justify-between mb-2">
              <h3
                id="qv-size-label"
                className="font-title text-[13px] font-semibold text-on-surface"
              >
                Choose Size
              </h3>
              <span className="font-label text-[11px] text-on-surface-variant">
                Select one
              </span>
            </div>
            <div
              role="radiogroup"
              aria-labelledby="qv-size-label"
              className="grid grid-cols-3 gap-2"
            >
              {item.sizes.map((size) => {
                const active = size.id === selectedSize.id;
                return (
                  <button
                    key={size.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setSelectedSizeId(size.id)}
                    className={`min-h-[54px] rounded-xl px-2.5 py-2 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                      active
                        ? 'bg-primary-soft border-2 border-primary'
                        : 'bg-surface border border-outline-variant/80 hover:border-primary'
                    }`}
                  >
                    <span
                      className={`block font-title text-[13px] font-semibold leading-tight truncate ${
                        active ? 'text-on-primary-soft' : 'text-on-surface'
                      }`}
                    >
                      {size.label}
                    </span>
                    <span
                      className={`block font-label text-[11px] mt-0.5 tabular-nums whitespace-nowrap ${
                        active ? 'text-on-primary-soft' : 'text-on-surface-variant'
                      }`}
                    >
                      {formatPKR(size.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Flavor selector */}
          {item.flavors && item.flavors.length > 0 && (
            <div>
              <div className="flex items-baseline justify-between mb-2">
                <h3
                  id="qv-flavor-label"
                  className="font-title text-[13px] font-semibold text-on-surface"
                >
                  Choose Flavor
                </h3>
                <span className="font-label text-[11px] text-on-surface-variant">
                  Select one
                </span>
              </div>
              <div
                role="radiogroup"
                aria-labelledby="qv-flavor-label"
                className="grid grid-cols-2 gap-2"
              >
                {item.flavors.map((flavor) => {
                  const active = flavor.id === selectedFlavor?.id;
                  const delta = flavor.priceDelta ?? 0;
                  return (
                    <button
                      key={flavor.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedFlavorId(flavor.id)}
                      className={`min-h-[44px] rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                        active
                          ? 'bg-primary-soft border-2 border-primary'
                          : 'bg-surface border border-outline-variant/80 hover:border-primary'
                      }`}
                    >
                      <span
                        className={`font-label text-[12px] font-medium leading-tight truncate ${
                          active ? 'text-on-primary-soft font-semibold' : 'text-on-surface'
                        }`}
                      >
                        {flavor.label}
                      </span>
                      {delta > 0 && (
                        <span
                          className={`font-label text-[10px] font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                            active ? 'text-on-primary-soft' : 'text-on-surface-variant'
                          }`}
                        >
                          +{formatPKR(delta)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Optional link to full item customization page */}
          <button
            type="button"
            onClick={() => onOpenFullDetails(item.id)}
            className="self-start inline-flex items-center gap-1 font-label text-[12px] font-semibold text-primary hover:text-primary-container transition-colors cursor-pointer"
          >
            Add extras &amp; full details
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Sticky action footer */}
        <div className="px-4 sm:px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-outline-variant/60 bg-surface-container-lowest flex items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-surface px-1.5 py-1 border border-outline-variant/70 shrink-0">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              aria-label="Decrease quantity"
              className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center hover:bg-primary-container disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span
              className="font-title text-[14px] font-semibold text-on-surface w-4 text-center tabular-nums"
              aria-live="polite"
            >
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Increase quantity"
              className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center hover:bg-primary-container transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 min-h-[46px] rounded-full bg-primary text-on-primary px-4 py-2.5 font-label text-[13px] sm:text-[14px] font-semibold shadow-sm hover:bg-primary-container transition-colors cursor-pointer whitespace-nowrap truncate focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Add · <span className="tabular-nums">{formatPKR(totalPrice)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
