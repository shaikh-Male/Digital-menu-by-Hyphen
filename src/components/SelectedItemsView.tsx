import { FormEvent, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  Copy,
  ExternalLink,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import {
  CartItem,
  KITCHEN_INFO,
  MENU_ITEMS,
  OrderRecord,
  PICKUP_FEE,
  STANDARD_DELIVERY_FEE,
  formatPKR,
  getItemUnitPrice,
} from '../data/menu';
import { FoodImage } from './FoodImage';

interface SelectedItemsViewProps {
  items: CartItem[];
  onBackToMenu: () => void;
  onEditLine: (line: CartItem) => void;
  onUpdateQuantity: (lineId: string, delta: number) => void;
  onRemoveLine: (lineId: string) => void;
  onClearCart: () => void;
  onOrderConfirmed: (record: OrderRecord) => void;
}

type FulfillmentMode = 'pickup' | 'delivery';

const PK_PHONE_REGEX = /^(\+92|92|0)?3\d{2}[\s-]?\d{7}$/;

export function SelectedItemsView({
  items,
  onBackToMenu,
  onEditLine,
  onUpdateQuantity,
  onRemoveLine,
  onClearCart,
  onOrderConfirmed,
}: SelectedItemsViewProps) {
  const [fulfillment, setFulfillment] = useState<FulfillmentMode>('pickup');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [formErrors, setFormErrors] = useState<{
    name?: string;
    phone?: string;
    address?: string;
  }>({});
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) =>
          sum +
          getItemUnitPrice(item.basePrice, item.selectedExtras, item.flavorPrice ?? 0) *
            item.quantity,
        0
      ),
    [items]
  );

  const serviceFee =
    items.length === 0
      ? 0
      : fulfillment === 'pickup'
      ? PICKUP_FEE
      : STANDARD_DELIVERY_FEE;

  const total = subtotal + serviceFee;

  const unavailableLineIds = useMemo(() => {
    const set = new Set<string>();
    for (const line of items) {
      const catalog = MENU_ITEMS.find((m) => m.id === line.itemId);
      if (!catalog || !catalog.available) {
        set.add(line.lineId);
      }
    }
    return set;
  }, [items]);

  const hasUnavailableItems = unavailableLineIds.size > 0;

  const handlePlaceOrder = (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || hasUnavailableItems) return;

    const errors: { name?: string; phone?: string; address?: string } = {};
    const trimmedName = customerName.trim();
    const trimmedPhone = phone.trim();
    const trimmedAddress = address.trim();

    if (trimmedName.length < 2) {
      errors.name = 'Please enter your full name.';
    }
    if (!PK_PHONE_REGEX.test(trimmedPhone)) {
      errors.phone = 'Enter a valid mobile number (e.g. 0300 1234567).';
    }
    if (fulfillment === 'delivery' && trimmedAddress.length < 8) {
      errors.address = 'Please enter a complete delivery address.';
    }

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const timestampPart = String(Date.now()).slice(-4);
    const orderNumber = `EB-${timestampPart}`;
    const itemCount = items.reduce((s, i) => s + i.quantity, 0);

    const itemLines = items.map((line) => {
      const unit = getItemUnitPrice(
        line.basePrice,
        line.selectedExtras,
        line.flavorPrice ?? 0
      );
      const variantText = line.flavorLabel
        ? `${line.sizeLabel}, ${line.flavorLabel}`
        : line.sizeLabel;
      const extrasText =
        line.selectedExtras.length > 0
          ? ` (${line.selectedExtras.map((ex) => ex.label).join(', ')})`
          : '';
      return `• ${line.quantity}x ${line.name} — ${variantText}${extrasText} · ${formatPKR(unit * line.quantity)}`;
    });

    const whatsappMessage = [
      `Order ${orderNumber} — ${KITCHEN_INFO.brand}`,
      `Mode: ${fulfillment === 'pickup' ? 'Pickup (Gulberg III)' : 'Delivery'}`,
      `Name: ${trimmedName}`,
      `Phone: ${trimmedPhone}`,
      fulfillment === 'delivery' ? `Address: ${trimmedAddress}` : null,
      notes.trim() ? `Notes: ${notes.trim()}` : null,
      '',
      ...itemLines,
      '',
      `Subtotal: ${formatPKR(subtotal)}`,
      `${fulfillment === 'pickup' ? 'Pickup fee' : 'Delivery fee'}: ${formatPKR(serviceFee)}`,
      `Total (COD): ${formatPKR(total)}`,
    ]
      .filter((line) => line !== null)
      .join('\n');

    const record: OrderRecord = {
      orderNumber,
      createdAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      fulfillment,
      customerName: trimmedName,
      phone: trimmedPhone,
      address: trimmedAddress,
      notes: notes.trim(),
      subtotal,
      serviceFee,
      total,
      itemCount,
      whatsappMessage,
    };

    setConfirmedOrder(record);
    setCopyStatus('idle');
    onOrderConfirmed(record);
    onClearCart();
  };

  const handleCopySummary = async () => {
    if (!confirmedOrder) return;
    try {
      await navigator.clipboard.writeText(confirmedOrder.whatsappMessage);
      setCopyStatus('copied');
      window.setTimeout(() => setCopyStatus('idle'), 2500);
    } catch {
      setCopyStatus('failed');
    }
  };

  const whatsappUrl = confirmedOrder
    ? `https://wa.me/${KITCHEN_INFO.whatsappNumber}?text=${encodeURIComponent(
        confirmedOrder.whatsappMessage
      )}`
    : '#';

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <div className="w-full max-w-6xl mx-auto min-h-screen bg-surface flex flex-col animate-surface-in">
        {/* Perfectly centered sticky 3-column header */}
        <header className="sticky top-0 z-30 bg-surface-container-lowest/95 backdrop-blur-md border-b border-outline-variant/80 px-4 sm:px-8 pt-[max(0.875rem,env(safe-area-inset-top))] pb-3.5 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <button
            type="button"
            onClick={onBackToMenu}
            className="justify-self-start min-h-[36px] inline-flex items-center gap-1 font-label text-[13px] font-medium text-on-surface hover:text-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            Menu
          </button>

          <span className="font-display text-lg font-bold text-primary whitespace-nowrap text-center">
            {confirmedOrder ? 'Order Ready' : 'Selected Items'}
          </span>

          <div className="justify-self-end">
            {items.length > 0 && !confirmedOrder && (
              <button
                type="button"
                onClick={onClearCart}
                className="font-label text-[12px] font-medium text-on-surface-variant hover:text-error transition-colors cursor-pointer whitespace-nowrap"
              >
                Clear
              </button>
            )}
          </div>
        </header>

        {confirmedOrder ? (
          <main className="px-5 sm:px-8 py-10 flex-1 flex flex-col items-center">
            <div className="w-full max-w-xl rounded-2xl bg-surface-container-lowest border border-outline-variant/70 p-6 sm:p-8 flex flex-col gap-5">
              <div className="flex flex-col items-center text-center gap-2">
                <div className="w-12 h-12 rounded-full bg-success-soft text-on-success-soft flex items-center justify-center">
                  <Check className="w-6 h-6" aria-hidden="true" />
                </div>
                <h1 className="type-headline-lg text-on-surface">
                  Order {confirmedOrder.orderNumber} ready
                </h1>
                <p className="type-body-md text-on-surface-variant max-w-md">
                  {confirmedOrder.fulfillment === 'pickup'
                    ? 'Send this summary on WhatsApp to start your Gulberg III pickup (~15–20 min). It is also saved in Kitchen Info.'
                    : 'Send this summary on WhatsApp to confirm your delivery. It is also saved in Kitchen Info.'}
                </p>
              </div>

              <textarea
                readOnly
                aria-label="Formatted WhatsApp order summary"
                value={confirmedOrder.whatsappMessage}
                rows={10}
                onFocus={(e) => e.currentTarget.select()}
                className="rounded-xl bg-surface p-4 border border-outline-variant/70 font-mono text-[12px] leading-relaxed text-on-surface resize-none focus:outline-none focus:border-primary"
              />

              {copyStatus === 'failed' && (
                <p className="font-label text-[12px] text-error text-center">
                  Automatic copy is blocked in this browser. Tap the summary box above to select and copy it manually.
                </p>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-5 py-3 font-label text-[13px] font-semibold hover:bg-primary-container transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  Open in WhatsApp
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface px-5 py-3 font-label text-[13px] font-semibold hover:bg-primary-soft transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copyStatus === 'copied' ? (
                    <>
                      <Check className="w-4 h-4 text-success" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      Copy message
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setConfirmedOrder(null);
                  onBackToMenu();
                }}
                className="self-center font-label text-[13px] font-semibold text-primary hover:text-primary-container cursor-pointer"
              >
                Back to menu
              </button>
            </div>
          </main>
        ) : items.length === 0 ? (
          <main className="px-5 sm:px-8 py-16 flex-1 flex flex-col items-center justify-center text-center gap-4">
            <div className="w-14 h-14 rounded-full bg-primary-soft text-primary flex items-center justify-center">
              <ShoppingBag className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="type-headline-lg text-on-surface">Your order is empty</h1>
            <p className="type-body-md text-on-surface-variant max-w-sm">
              Browse the Ember &amp; Bun menu and customize a smash burger, crispy side, or shake.
            </p>
            <button
              type="button"
              onClick={onBackToMenu}
              className="mt-1 rounded-full bg-primary text-on-primary px-6 py-3 font-label text-[14px] font-semibold hover:bg-primary-container transition-colors cursor-pointer"
            >
              Browse menu
            </button>
          </main>
        ) : (
          <main className="px-4 sm:px-8 pt-5 pb-[max(2rem,env(safe-area-inset-bottom))] flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
            {/* Left Column: Cart Lines */}
            <section className="lg:col-span-7 flex flex-col gap-4" aria-label="Order items">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h1 className="type-headline-md text-on-surface">
                  Your items ({items.reduce((s, i) => s + i.quantity, 0)})
                </h1>
              </div>

              <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/70 divide-y divide-outline-variant/60">
                {items.map((line) => {
                  const unit = getItemUnitPrice(
                    line.basePrice,
                    line.selectedExtras,
                    line.flavorPrice ?? 0
                  );
                  const lineTotal = unit * line.quantity;
                  const isUnavailable = unavailableLineIds.has(line.lineId);
                  return (
                    <article
                      key={line.lineId}
                      className={`p-4 flex items-start gap-4 ${
                        isUnavailable ? 'bg-error-soft/30' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onEditLine(line)}
                        className="w-20 h-20 rounded-xl overflow-hidden bg-surface-container-low shrink-0 cursor-pointer"
                        aria-label={`Edit ${line.name}`}
                      >
                        <FoodImage
                          src={line.image}
                          alt={line.name}
                          className={`w-full h-full object-cover ${
                            isUnavailable ? 'grayscale opacity-65' : ''
                          }`}
                        />
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <button
                              type="button"
                              onClick={() => onEditLine(line)}
                              className="text-left cursor-pointer"
                            >
                              <h2 className="type-title-md text-on-surface hover:text-primary transition-colors">
                                {line.name}
                              </h2>
                            </button>
                            {isUnavailable && (
                              <span className="rounded-full bg-error-soft text-on-error-soft px-2 py-0.5 font-label text-[11px] font-medium">
                                Sold Out
                              </span>
                            )}
                          </div>
                          <span className="font-headline text-[15px] font-bold text-primary tabular-nums shrink-0">
                            {formatPKR(lineTotal)}
                          </span>
                        </div>

                        <p className="font-label text-[12px] text-on-surface-variant mt-0.5">
                          {line.sizeLabel}
                          {line.flavorLabel && <> · {line.flavorLabel}</>}
                          {line.selectedExtras.length > 0 && (
                            <>
                              {' · '}
                              {line.selectedExtras.map((e) => e.label).join(', ')}
                            </>
                          )}
                        </p>

                        <button
                          type="button"
                          onClick={() => onEditLine(line)}
                          className="mt-1 font-label text-[11px] font-semibold text-primary hover:text-primary-container cursor-pointer"
                        >
                          Edit options
                        </button>

                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center gap-2 rounded-full bg-surface px-1 py-1 border border-outline-variant/70">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(line.lineId, -1)}
                              aria-label={`Decrease quantity for ${line.name}`}
                              className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center hover:bg-primary-container transition-colors cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <span className="font-title text-[13px] font-semibold text-on-surface w-4 text-center tabular-nums">
                              {line.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(line.lineId, 1)}
                              aria-label={`Increase quantity for ${line.name}`}
                              className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center hover:bg-primary-container transition-colors cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveLine(line.lineId)}
                            aria-label={`Remove ${line.name}`}
                            className="min-h-[36px] px-2 inline-flex items-center gap-1 font-label text-[12px] text-on-surface-variant hover:text-error transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={onBackToMenu}
                className="self-start inline-flex items-center gap-1.5 font-label text-[13px] font-semibold text-primary hover:text-primary-container transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add more items
              </button>
            </section>

            {/* Right Column: Fulfillment & Checkout */}
            <form
              onSubmit={handlePlaceOrder}
              noValidate
              className="lg:col-span-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/70 p-5 flex flex-col gap-4"
            >
              <h2 className="type-title-lg text-on-surface">Order Summary</h2>

              <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-surface border border-outline-variant/70">
                <button
                  type="button"
                  onClick={() => {
                    setFulfillment('pickup');
                    setFormErrors((e) => ({ ...e, address: undefined }));
                  }}
                  className={`rounded-full py-2 font-label text-[12px] font-semibold transition-colors cursor-pointer ${
                    fulfillment === 'pickup'
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Pickup ({formatPKR(PICKUP_FEE)})
                </button>
                <button
                  type="button"
                  onClick={() => setFulfillment('delivery')}
                  className={`rounded-full py-2 font-label text-[12px] font-semibold transition-colors cursor-pointer ${
                    fulfillment === 'delivery'
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Delivery ({formatPKR(STANDARD_DELIVERY_FEE)})
                </button>
              </div>

              {fulfillment === 'pickup' && (
                <p className="flex items-start gap-2 rounded-xl bg-primary-soft/60 px-3 py-2.5 font-label text-[12px] text-on-primary-soft">
                  <MapPin className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    {KITCHEN_INFO.streetAddress} · {KITCHEN_INFO.prepRange}
                  </span>
                </p>
              )}

              <div className="flex flex-col gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-medium text-on-surface-variant">
                    Full name
                  </span>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (formErrors.name) setFormErrors((er) => ({ ...er, name: undefined }));
                    }}
                    placeholder="e.g. Hamza Tariq"
                    aria-invalid={Boolean(formErrors.name)}
                    className={`rounded-lg border bg-surface px-3 py-2.5 text-[16px] sm:text-[13px] text-on-surface focus:outline-none focus:border-primary ${
                      formErrors.name ? 'border-error' : 'border-outline-variant'
                    }`}
                  />
                  {formErrors.name && (
                    <span className="font-label text-[11px] text-error">{formErrors.name}</span>
                  )}
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-medium text-on-surface-variant">
                    Phone / WhatsApp
                  </span>
                  <input
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (formErrors.phone) setFormErrors((er) => ({ ...er, phone: undefined }));
                    }}
                    placeholder="0300 1234567"
                    aria-invalid={Boolean(formErrors.phone)}
                    className={`rounded-lg border bg-surface px-3 py-2.5 text-[16px] sm:text-[13px] text-on-surface focus:outline-none focus:border-primary ${
                      formErrors.phone ? 'border-error' : 'border-outline-variant'
                    }`}
                  />
                  {formErrors.phone && (
                    <span className="font-label text-[11px] text-error">{formErrors.phone}</span>
                  )}
                </label>

                {fulfillment === 'delivery' && (
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[12px] font-medium text-on-surface-variant">
                      Delivery address
                    </span>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => {
                        setAddress(e.target.value);
                        if (formErrors.address) {
                          setFormErrors((er) => ({ ...er, address: undefined }));
                        }
                      }}
                      placeholder="House, street, block, area"
                      aria-invalid={Boolean(formErrors.address)}
                      className={`rounded-lg border bg-surface px-3 py-2.5 text-[16px] sm:text-[13px] text-on-surface focus:outline-none focus:border-primary ${
                        formErrors.address ? 'border-error' : 'border-outline-variant'
                      }`}
                    />
                    {formErrors.address && (
                      <span className="font-label text-[11px] text-error">
                        {formErrors.address}
                      </span>
                    )}
                  </label>
                )}

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-medium text-on-surface-variant">
                    Kitchen notes (optional)
                  </span>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Extra napkins, sauce on side..."
                    className="rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-[16px] sm:text-[13px] text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>
              </div>

              <div className="border-t border-outline-variant/60 pt-3 flex flex-col gap-2 text-[13px]">
                <div className="flex items-center justify-between text-on-surface-variant">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatPKR(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-on-surface-variant">
                  <span>{fulfillment === 'pickup' ? 'Pickup fee' : 'Delivery fee'}</span>
                  <span className="tabular-nums">{formatPKR(serviceFee)}</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-outline-variant/60">
                  <span className="type-title-md text-on-surface">Total (COD)</span>
                  <span className="type-headline-md text-primary tabular-nums">
                    {formatPKR(total)}
                  </span>
                </div>
              </div>

              {hasUnavailableItems && (
                <p className="rounded-xl bg-error-soft text-on-error-soft px-3 py-2 font-label text-[12px] font-medium">
                  Remove sold-out items before placing your order.
                </p>
              )}

              <button
                type="submit"
                disabled={hasUnavailableItems}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-6 py-3.5 font-label text-[14px] font-semibold shadow-md hover:bg-primary-container disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Place Order via WhatsApp · <span className="tabular-nums">{formatPKR(total)}</span>
              </button>
            </form>
          </main>
        )}
      </div>
    </div>
  );
}
