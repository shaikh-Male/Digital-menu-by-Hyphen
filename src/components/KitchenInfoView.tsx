import { useState } from 'react';
import {
  Check,
  ChevronLeft,
  Clock,
  Copy,
  Flame,
  MapPin,
  MessageCircle,
  Moon,
  Phone,
  Sun,
  Truck,
} from 'lucide-react';
import {
  KITCHEN_INFO,
  OrderRecord,
  PICKUP_FEE,
  STANDARD_DELIVERY_FEE,
  formatPKR,
} from '../data/menu';
import { FloatingNav, NavTab } from './FloatingNav';

interface KitchenInfoViewProps {
  savedCount: number;
  isDark: boolean;
  orderHistory: OrderRecord[];
  onToggleTheme: () => void;
  onBack: () => void;
  onNavigateTab: (tab: NavTab) => void;
}

export function KitchenInfoView({
  savedCount,
  isDark,
  orderHistory,
  onToggleTheme,
  onBack,
  onNavigateTab,
}: KitchenInfoViewProps) {
  const [copiedOrder, setCopiedOrder] = useState<string | null>(null);

  const whatsappHref = `https://wa.me/${KITCHEN_INFO.whatsappNumber}?text=${encodeURIComponent(
    'Hi Ember & Bun! I have a question about the menu.'
  )}`;

  const handleCopyOrder = async (order: OrderRecord) => {
    try {
      await navigator.clipboard.writeText(order.whatsappMessage);
      setCopiedOrder(order.orderNumber);
      window.setTimeout(() => setCopiedOrder(null), 2000);
    } catch {
      setCopiedOrder(null);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <div className="w-full max-w-6xl mx-auto min-h-screen bg-surface flex flex-col animate-surface-in">
        <header className="sticky top-0 z-30 bg-surface-container-lowest/95 backdrop-blur-md border-b border-outline-variant/80 px-4 sm:px-8 pt-[max(0.875rem,env(safe-area-inset-top))] pb-3.5 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            className="justify-self-start min-h-[36px] inline-flex items-center gap-1.5 font-label text-[13px] font-medium text-on-surface hover:text-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            Menu
          </button>

          <span className="font-display text-lg font-bold text-primary whitespace-nowrap text-center">
            Kitchen Info
          </span>

          <div className="w-12" aria-hidden="true" />
        </header>

        <main className="px-4 sm:px-8 pt-5 pb-[max(7rem,calc(env(safe-area-inset-bottom)+6rem))] flex-1 flex flex-col gap-5">
          {/* Hero identity card */}
          <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/70 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-primary-soft text-primary flex items-center justify-center shrink-0">
                <Flame className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="type-headline-lg text-on-surface">
                    {KITCHEN_INFO.brand}
                  </h1>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-label text-[12px] font-medium ${
                      KITCHEN_INFO.isOpen
                        ? 'bg-success-soft text-on-success-soft'
                        : 'bg-error-soft text-on-error-soft'
                    }`}
                  >
                    {KITCHEN_INFO.isOpen ? 'Open Now' : 'Closed'}
                  </span>
                </div>
                <p className="type-body-md text-on-surface-variant mt-1">
                  {KITCHEN_INFO.halalNote}
                </p>
              </div>
            </div>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-5 py-2.5 font-label text-[13px] font-semibold hover:bg-primary-container transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              Message on WhatsApp
            </a>
          </section>

          {/* Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/70 p-5 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-primary-soft text-primary flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="type-title-md text-on-surface">Location</h2>
                <p className="type-body-md text-on-surface mt-0.5">
                  {KITCHEN_INFO.streetAddress}
                </p>
                <p className="font-label text-[12px] text-on-surface-variant">
                  {KITCHEN_INFO.cityLine}
                </p>
              </div>
            </section>

            <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/70 p-5 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-primary-soft text-primary flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="type-title-md text-on-surface">Opening Hours</h2>
                <p className="type-body-md text-on-surface mt-0.5">
                  {KITCHEN_INFO.hoursFull}
                </p>
                <p className="font-label text-[12px] text-on-surface-variant">
                  {KITCHEN_INFO.prepRange} for pickup
                </p>
              </div>
            </section>

            <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/70 p-5 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-primary-soft text-primary flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="type-title-md text-on-surface">Pickup &amp; Delivery</h2>
                <p className="type-body-md text-on-surface mt-0.5">
                  Counter pickup · Cash on Delivery
                </p>
                <p className="font-label text-[12px] text-on-surface-variant tabular-nums">
                  Pickup {formatPKR(PICKUP_FEE)} · Delivery {formatPKR(STANDARD_DELIVERY_FEE)}
                </p>
              </div>
            </section>

            <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/70 p-5 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-primary-soft text-primary flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="type-title-md text-on-surface">Phone &amp; WhatsApp</h2>
                <p className="type-body-md text-on-surface mt-0.5 tabular-nums">
                  {KITCHEN_INFO.displayPhone}
                </p>
                <p className="font-label text-[12px] text-on-surface-variant">
                  Tap the button above for direct chat
                </p>
              </div>
            </section>
          </div>

          {/* Appearance Toggle */}
          <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/70 p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-primary-soft text-primary flex items-center justify-center shrink-0">
                {isDark ? (
                  <Moon className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Sun className="w-5 h-5" aria-hidden="true" />
                )}
              </div>
              <div>
                <h2 className="type-title-md text-on-surface">Appearance</h2>
                <p className="font-label text-[12px] text-on-surface-variant">
                  Currently using {isDark ? 'Dark' : 'Light'} theme
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-pressed={isDark}
              className="rounded-full bg-primary-soft text-on-primary-soft px-4 py-2 font-label text-[12px] font-semibold hover:bg-primary hover:text-on-primary transition-colors cursor-pointer whitespace-nowrap"
            >
              Switch to {isDark ? 'Light' : 'Dark'}
            </button>
          </section>

          {/* Saved Recent Orders */}
          <section className="flex flex-col gap-3">
            <h2 className="type-title-lg text-on-surface">Recent Orders</h2>
            {orderHistory.length === 0 ? (
              <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/70 p-6 text-center">
                <p className="type-body-md text-on-surface-variant">
                  Orders you prepare on this device will appear here for easy reference.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {orderHistory.slice(0, 5).map((order) => {
                  const waUrl = `https://wa.me/${KITCHEN_INFO.whatsappNumber}?text=${encodeURIComponent(
                    order.whatsappMessage
                  )}`;
                  const isCopied = copiedOrder === order.orderNumber;
                  return (
                    <article
                      key={order.orderNumber}
                      className="rounded-2xl bg-surface-container-lowest border border-outline-variant/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="type-title-md text-on-surface">
                            {order.orderNumber} ·{' '}
                            {order.fulfillment === 'pickup' ? 'Pickup' : 'Delivery'}
                          </span>
                          <span className="font-headline text-[15px] font-bold text-primary tabular-nums">
                            {formatPKR(order.total)}
                          </span>
                        </div>
                        <p className="font-label text-[12px] text-on-surface-variant">
                          {order.customerName} · {order.itemCount}{' '}
                          {order.itemCount === 1 ? 'item' : 'items'} · {order.createdAt}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyOrder(order)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-outline-variant px-3.5 py-1.5 font-label text-[12px] font-medium text-on-surface hover:bg-primary-soft transition-colors cursor-pointer"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-success" aria-hidden="true" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                              Copy
                            </>
                          )}
                        </button>
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-primary text-on-primary px-3.5 py-1.5 font-label text-[12px] font-semibold hover:bg-primary-container transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          WhatsApp
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </main>
      </div>

      <FloatingNav
        active="kitchen"
        savedCount={savedCount}
        onSelect={onNavigateTab}
      />
    </div>
  );
}
