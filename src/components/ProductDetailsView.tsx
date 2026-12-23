import { KeyboardEvent, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, Heart, Minus, Plus } from 'lucide-react';
import {
  CartItem,
  ExtraOption,
  FlavorOption,
  KITCHEN_INFO,
  MenuItem,
  formatPKR,
  getItemUnitPrice,
} from '../data/menu';
import { FoodImage } from './FoodImage';

interface ProductDetailsViewProps {
  item: MenuItem;
  isFavorite: boolean;
  editingLine?: CartItem;
  onToggleFavorite: (itemId: string) => void;
  onBackToMenu: () => void;
  onSubmitOrder: (payload: {
    item: MenuItem;
    sizeId: string;
    sizeLabel: string;
    basePrice: number;
    flavor?: FlavorOption;
    selectedExtras: ExtraOption[];
    quantity: number;
    editingLineId?: string;
  }) => void;
}

export function ProductDetailsView({
  item,
  isFavorite,
  editingLine,
  onToggleFavorite,
  onBackToMenu,
  onSubmitOrder,
}: ProductDetailsViewProps) {
  const [selectedSizeId, setSelectedSizeId] = useState<string>(
    editingLine?.sizeId ?? item.defaultSizeId
  );
  const [selectedFlavorId, setSelectedFlavorId] = useState<string | undefined>(
    editingLine?.flavorId ?? item.defaultFlavorId ?? item.flavors?.[0]?.id
  );
  const [selectedExtraIds, setSelectedExtraIds] = useState<string[]>(
    editingLine ? editingLine.selectedExtras.map((e) => e.id) : []
  );
  const [quantity, setQuantity] = useState<number>(editingLine?.quantity ?? 1);

  useEffect(() => {
    setSelectedSizeId(editingLine?.sizeId ?? item.defaultSizeId);
    setSelectedFlavorId(
      editingLine?.flavorId ?? item.defaultFlavorId ?? item.flavors?.[0]?.id
    );
    setSelectedExtraIds(
      editingLine ? editingLine.selectedExtras.map((e) => e.id) : []
    );
    setQuantity(editingLine?.quantity ?? 1);
  }, [item.id, item.defaultSizeId, item.defaultFlavorId, item.flavors, editingLine?.lineId]);

  const selectedSize = useMemo(
    () => item.sizes.find((s) => s.id === selectedSizeId) ?? item.sizes[0],
    [item.sizes, selectedSizeId]
  );

  const selectedFlavor = useMemo(
    () => item.flavors?.find((f) => f.id === selectedFlavorId) ?? item.flavors?.[0],
    [item.flavors, selectedFlavorId]
  );

  const selectedExtras = useMemo(
    () => item.extras.filter((extra) => selectedExtraIds.includes(extra.id)),
    [item.extras, selectedExtraIds]
  );

  const addonOptions = useMemo(
    () => item.extras.filter((e) => e.kind === 'addon'),
    [item.extras]
  );

  const preferenceOptions = useMemo(
    () => item.extras.filter((e) => e.kind === 'preference'),
    [item.extras]
  );

  const unitPrice = useMemo(
    () =>
      getItemUnitPrice(
        selectedSize.price,
        selectedExtras,
        selectedFlavor?.priceDelta ?? 0
      ),
    [selectedSize.price, selectedExtras, selectedFlavor?.priceDelta]
  );

  const totalPrice = unitPrice * quantity;

  const toggleExtra = (extraId: string) => {
    setSelectedExtraIds((prev) =>
      prev.includes(extraId)
        ? prev.filter((id) => id !== extraId)
        : [...prev, extraId]
    );
  };

  const handleSizeKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = item.sizes[(index + 1) % item.sizes.length];
      setSelectedSizeId(next.id);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = item.sizes[(index - 1 + item.sizes.length) % item.sizes.length];
      setSelectedSizeId(prev.id);
    }
  };

  const handleSubmit = () => {
    onSubmitOrder({
      item,
      sizeId: selectedSize.id,
      sizeLabel: selectedSize.label,
      basePrice: selectedSize.price,
      flavor: selectedFlavor,
      selectedExtras,
      quantity,
      editingLineId: editingLine?.lineId,
    });
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <div className="w-full max-w-6xl mx-auto min-h-screen bg-surface flex flex-col animate-surface-in">
        <div className="grid grid-cols-1 md:grid-cols-2 flex-1 items-start">
          {/* Left / Top Burgundy Hero Arch — sticky on desktop */}
          <div className="relative bg-surface md:bg-primary/5 flex flex-col items-center justify-start pb-5 md:p-6 md:sticky md:top-0">
            <div className="w-full bg-primary rounded-b-[38px] md:rounded-2xl relative flex flex-col items-center justify-end md:justify-center pt-[max(4.75rem,calc(env(safe-area-inset-top)+4rem))] pb-6 px-5 md:min-h-[540px] md:pt-14 md:pb-8">
              <div
                className="pointer-events-none absolute inset-0 rounded-b-[38px] md:rounded-2xl"
                style={{
                  background:
                    item.imageMood === 'burgundy'
                      ? 'radial-gradient(circle at 50% 45%, #730B14 0%, #980B0B 72%, #700003 100%)'
                      : 'radial-gradient(circle at 50% 45%, #A91515 0%, #980B0B 68%, #700003 100%)',
                }}
                aria-hidden="true"
              />

              {/* Top Contextual Header respecting notch safe-area */}
              <div className="absolute top-[max(0.875rem,env(safe-area-inset-top))] left-4 right-4 sm:left-5 sm:right-5 flex items-center justify-between gap-2 z-20">
                <button
                  type="button"
                  onClick={onBackToMenu}
                  className="h-10 pl-2.5 pr-3.5 rounded-full bg-surface-container-lowest text-on-surface shadow-sm flex items-center gap-1 font-label text-[13px] font-medium hover:bg-surface-container-low transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer whitespace-nowrap"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  <span>{editingLine ? 'Order' : 'Menu'}</span>
                </button>

                <span className="hidden sm:inline font-display text-[13px] font-bold text-white/90 whitespace-nowrap">
                  {KITCHEN_INFO.brand}
                </span>

                <button
                  type="button"
                  onClick={() => onToggleFavorite(item.id)}
                  aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
                  aria-pressed={isFavorite}
                  className="w-10 h-10 rounded-full bg-surface-container-lowest text-primary shadow-sm flex items-center justify-center hover:bg-primary-soft transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer"
                >
                  <Heart
                    className="w-5 h-5"
                    fill={isFavorite ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                </button>
              </div>

              {/* Consistent 4:3 Hero Photo Frame */}
              <div className="relative z-10 w-full max-w-[270px] sm:max-w-[320px] md:max-w-[360px] aspect-[4/3] rounded-2xl overflow-hidden shadow-[0_22px_36px_rgba(30,27,27,0.32)] ring-2 ring-white/15 bg-surface-container-lowest">
                <FoodImage
                  src={item.image}
                  alt={item.name}
                  className={`w-full h-full object-cover select-none ${
                    item.available ? '' : 'grayscale opacity-75'
                  }`}
                  fallbackClassName="w-full h-full bg-primary-container text-on-primary"
                />
              </div>

              <p className="hidden md:block relative z-10 mt-6 font-label text-[12px] text-white/85">
                {KITCHEN_INFO.brand} · {KITCHEN_INFO.area} · Ready in {item.prepMinutes}
              </p>
            </div>
          </div>

          {/* Right / Bottom Product Information (no reviews tab) */}
          <main className="px-4 sm:px-6 pt-1 pb-[max(6.25rem,calc(env(safe-area-inset-bottom)+5.5rem))] md:pb-8 md:p-8 flex flex-col gap-5">
            {editingLine && (
              <div className="rounded-xl bg-primary-soft text-on-primary-soft px-3.5 py-2 font-label text-[12px] font-medium">
                Editing item in your order — changes will update the existing line.
              </div>
            )}

            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h1 className="type-headline-lg text-on-surface text-balance">
                  {item.name}
                </h1>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <span className="font-label text-[12px] font-medium text-on-surface-variant">
                    {item.category}
                  </span>
                  <span className="text-on-surface-variant" aria-hidden="true">
                    ·
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-label text-[12px] font-medium ${
                      item.available
                        ? 'bg-success-soft text-on-success-soft'
                        : 'bg-error-soft text-on-error-soft'
                    }`}
                  >
                    {item.available ? 'In Stock' : 'Sold Out'}
                  </span>
                  <span className="text-on-surface-variant" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-label text-[12px] text-on-surface-variant">
                    {item.prepMinutes}
                  </span>
                </div>
              </div>
              <span
                aria-live="polite"
                className="type-headline-md text-primary tabular-nums shrink-0 whitespace-nowrap"
              >
                {formatPKR(unitPrice)}
              </span>
            </div>

            <section className="flex flex-col gap-5" aria-label="Product details">
              {item.dealSummary && (
                <p className="font-label text-[13px] font-semibold text-primary">
                  Includes: {item.dealSummary}
                </p>
              )}
              <p className="type-body-md text-on-surface-variant text-pretty leading-relaxed">
                {item.description}
              </p>

              <div className="flex flex-col gap-3">
                <div>
                  <h2 className="type-title-md text-on-surface mb-1">Ingredients</h2>
                  <p className="type-body-md text-on-surface-variant">
                    {item.ingredients.join(' · ')}
                  </p>
                </div>

                <div>
                  <h2 className="type-title-md text-on-surface mb-1">
                    Dietary &amp; Allergens
                  </h2>
                  <p className="type-body-md text-on-surface-variant">
                    {item.dietaryTags.join(' · ')}
                  </p>
                </div>
              </div>

              {/* Size Options with radiogroup semantics */}
              <div>
                <h2 id="size-group-label" className="type-title-md text-on-surface mb-2">
                  Choose Size
                </h2>
                <div
                  role="radiogroup"
                  aria-labelledby="size-group-label"
                  className="grid grid-cols-3 gap-2.5"
                >
                  {item.sizes.map((size, idx) => {
                    const active = size.id === selectedSizeId;
                    return (
                      <button
                        key={size.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        tabIndex={active ? 0 : -1}
                        onClick={() => setSelectedSizeId(size.id)}
                        onKeyDown={(e) => handleSizeKeyDown(e, idx)}
                        className={`rounded-xl p-2.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                          active
                            ? 'bg-primary-soft border-2 border-primary'
                            : 'bg-surface-container-lowest border border-outline-variant hover:border-primary'
                        }`}
                      >
                        <span
                          className={`block font-title text-[14px] font-semibold leading-5 ${
                            active ? 'text-on-primary-soft' : 'text-on-surface'
                          }`}
                        >
                          {size.label}
                        </span>
                        <span
                          className={`block font-label text-[12px] font-medium tabular-nums ${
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

              {/* Flavor Options with radiogroup semantics */}
              {item.flavors && item.flavors.length > 0 && (
                <div>
                  <h2 id="flavor-group-label" className="type-title-md text-on-surface mb-2">
                    Choose Flavor
                  </h2>
                  <div
                    role="radiogroup"
                    aria-labelledby="flavor-group-label"
                    className="grid grid-cols-2 sm:grid-cols-3 gap-2.5"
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
                          className={`min-h-[46px] rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                            active
                              ? 'bg-primary-soft border-2 border-primary'
                              : 'bg-surface-container-lowest border border-outline-variant hover:border-primary'
                          }`}
                        >
                          <span
                            className={`font-title text-[13px] font-semibold leading-tight truncate ${
                              active ? 'text-on-primary-soft' : 'text-on-surface'
                            }`}
                          >
                            {flavor.label}
                          </span>
                          {delta > 0 && (
                            <span
                              className={`font-label text-[11px] font-medium tabular-nums whitespace-nowrap shrink-0 ${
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

              {/* Paid Add-ons */}
              {addonOptions.length > 0 && (
                <div>
                  <h2 className="type-title-md text-on-surface mb-2">Add Extras</h2>
                  <div className="rounded-xl bg-surface-container-lowest border border-outline-variant/80 divide-y divide-outline-variant/60">
                    {addonOptions.map((extra) => {
                      const checked = selectedExtraIds.includes(extra.id);
                      return (
                        <label
                          key={extra.id}
                          className="flex items-center justify-between min-h-[48px] px-3.5 py-2.5 cursor-pointer hover:bg-surface-container-low/60 transition-colors first:rounded-t-xl last:rounded-b-xl"
                        >
                          <span className="flex items-center gap-3 type-body-md text-on-surface">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleExtra(extra.id)}
                              className="ember-checkbox"
                            />
                            {extra.label}
                          </span>
                          <span className="font-label text-[12px] font-medium text-on-surface-variant tabular-nums whitespace-nowrap">
                            +{formatPKR(extra.price)}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Preferences (no "Free" wording) */}
              {preferenceOptions.length > 0 && (
                <div>
                  <h2 className="type-title-md text-on-surface mb-2">Preferences</h2>
                  <div className="rounded-xl bg-surface-container-lowest border border-outline-variant/80 divide-y divide-outline-variant/60">
                    {preferenceOptions.map((pref) => {
                      const checked = selectedExtraIds.includes(pref.id);
                      return (
                        <label
                          key={pref.id}
                          className="flex items-center justify-between min-h-[48px] px-3.5 py-2.5 cursor-pointer hover:bg-surface-container-low/60 transition-colors first:rounded-t-xl last:rounded-b-xl"
                        >
                          <span className="flex items-center gap-3 type-body-md text-on-surface">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleExtra(pref.id)}
                              className="ember-checkbox"
                            />
                            {pref.label}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          </main>
        </div>

        {/* Sticky Bottom Action Bar with iOS safe-area inset */}
        <footer className="fixed md:static bottom-0 left-0 right-0 bg-surface-container-lowest/96 backdrop-blur-md border-t border-outline-variant/70 px-4 sm:px-6 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-3 z-30">
          <div className="inline-flex items-center gap-2 sm:gap-3 rounded-full bg-surface px-1.5 py-1 border border-outline-variant/70 shrink-0">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              aria-label="Decrease quantity"
              className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center hover:bg-primary-container disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <Minus className="w-4 h-4" aria-hidden="true" />
            </button>
            <span
              className="type-title-md text-on-surface w-5 text-center tabular-nums"
              aria-live="polite"
            >
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Increase quantity"
              className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center hover:bg-primary-container transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!item.available}
            className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-4 sm:px-6 py-3 font-label text-[13px] sm:text-[14px] font-semibold shadow-md hover:bg-primary-container disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span aria-live="polite" className="truncate">
              {editingLine ? 'Update' : 'Add to Order'} ·{' '}
              <span className="tabular-nums">{formatPKR(totalPrice)}</span>
            </span>
          </button>
        </footer>
      </div>
    </div>
  );
}
