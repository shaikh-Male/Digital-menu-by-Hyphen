import { useEffect, useMemo, useState } from 'react';
import {
  CartItem,
  ExtraOption,
  FlavorOption,
  MENU_ITEMS,
  MenuItem,
  OrderRecord,
} from './data/menu';
import { MainMenuView } from './components/MainMenuView';
import { ProductDetailsView } from './components/ProductDetailsView';
import { SelectedItemsView } from './components/SelectedItemsView';
import { KitchenInfoView } from './components/KitchenInfoView';
import { NavTab } from './components/FloatingNav';
import { FloatingCartButton } from './components/FloatingCartButton';
import { QuickVariantModal } from './components/QuickVariantModal';

type RouteState =
  | { page: 'home' }
  | { page: 'browse' }
  | { page: 'saved' }
  | { page: 'kitchen' }
  | { page: 'cart' }
  | { page: 'details'; itemId: string; editLineId?: string };

interface ToastState {
  message: string;
  undo?: () => void;
}

const STORAGE_CART = 'ember-bun-cart-v1';
const STORAGE_FAVS = 'ember-bun-favs-v1';
const STORAGE_ORDERS = 'ember-bun-orders-v1';
const STORAGE_THEME = 'ember-bun-theme-v1';

function readStoredJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function parseHash(hash: string): RouteState {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (!clean || clean === 'home' || clean === 'menu') return { page: 'home' };
  if (clean === 'browse') return { page: 'browse' };
  if (clean === 'saved') return { page: 'saved' };
  if (clean === 'kitchen') return { page: 'kitchen' };
  if (clean === 'cart') return { page: 'cart' };
  if (clean.startsWith('item/')) {
    const itemId = decodeURIComponent(clean.slice(5));
    if (MENU_ITEMS.some((i) => i.id === itemId)) {
      return { page: 'details', itemId };
    }
  }
  if (clean.startsWith('edit/')) {
    const encoded = clean.slice(5);
    const editLineId = decodeURIComponent(encoded);
    const itemId = editLineId.split('::')[0];
    if (MENU_ITEMS.some((i) => i.id === itemId)) {
      return { page: 'details', itemId, editLineId };
    }
  }
  return { page: 'home' };
}

function routeToHash(route: RouteState): string {
  switch (route.page) {
    case 'home':
      return '#home';
    case 'browse':
      return '#browse';
    case 'saved':
      return '#saved';
    case 'kitchen':
      return '#kitchen';
    case 'cart':
      return '#cart';
    case 'details':
      return route.editLineId
        ? `#edit/${encodeURIComponent(route.editLineId)}`
        : `#item/${encodeURIComponent(route.itemId)}`;
  }
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(() => parseHash(window.location.hash));
  const [cart, setCart] = useState<CartItem[]>(() => readStoredJSON(STORAGE_CART, []));
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    readStoredJSON(STORAGE_FAVS, ['double-smash-burger'])
  );
  const [orderHistory, setOrderHistory] = useState<OrderRecord[]>(() =>
    readStoredJSON(STORAGE_ORDERS, [])
  );
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_THEME);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return false;
    } catch {
      return false;
    }
  });
  const [toast, setToast] = useState<ToastState | null>(null);
  const [pickerItem, setPickerItem] = useState<MenuItem | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem(STORAGE_THEME, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  const navigate = (next: RouteState) => {
    const targetHash = routeToHash(next);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CART, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_FAVS, JSON.stringify(favoriteIds));
    } catch {
      // ignore storage quota errors
    }
  }, [favoriteIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_ORDERS, JSON.stringify(orderHistory));
    } catch {
      // ignore storage quota errors
    }
  }, [orderHistory]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), toast.undo ? 3600 : 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const handleToggleFavorite = (itemId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  const buildLineId = (
    itemId: string,
    sizeId: string,
    flavorId: string | undefined,
    extras: ExtraOption[]
  ) => {
    const extraSignature = extras
      .map((e) => e.id)
      .sort()
      .join('|');
    return `${itemId}::${sizeId}::${flavorId ?? ''}::${extraSignature}`;
  };

  const handleSubmitOrder = (payload: {
    item: MenuItem;
    sizeId: string;
    sizeLabel: string;
    basePrice: number;
    flavor?: FlavorOption;
    selectedExtras: ExtraOption[];
    quantity: number;
    editingLineId?: string;
  }) => {
    const nextLineId = buildLineId(
      payload.item.id,
      payload.sizeId,
      payload.flavor?.id,
      payload.selectedExtras
    );

    const newLine: CartItem = {
      lineId: nextLineId,
      itemId: payload.item.id,
      name: payload.item.name,
      image: payload.item.image,
      category: payload.item.category,
      sizeId: payload.sizeId,
      sizeLabel: payload.sizeLabel,
      basePrice: payload.basePrice,
      flavorId: payload.flavor?.id,
      flavorLabel: payload.flavor?.label,
      flavorPrice: payload.flavor?.priceDelta ?? 0,
      selectedExtras: payload.selectedExtras,
      quantity: payload.quantity,
    };

    setCart((prev) => {
      if (payload.editingLineId) {
        const withoutOld = prev.filter((l) => l.lineId !== payload.editingLineId);
        const existingTarget = withoutOld.find((l) => l.lineId === nextLineId);
        if (existingTarget) {
          return withoutOld.map((l) =>
            l.lineId === nextLineId
              ? { ...l, quantity: l.quantity + payload.quantity }
              : l
          );
        }
        return [...withoutOld, newLine];
      }

      const existing = prev.find((l) => l.lineId === nextLineId);
      if (existing) {
        return prev.map((l) =>
          l.lineId === nextLineId
            ? { ...l, quantity: l.quantity + payload.quantity }
            : l
        );
      }
      return [...prev, newLine];
    });

    setToast({
      message: payload.editingLineId
        ? `Updated ${payload.item.shortName}`
        : `Added ${payload.item.shortName} to order`,
    });
    navigate({ page: 'cart' });
  };

  const handleOpenVariantPicker = (item: MenuItem) => {
    if (!item.available) return;
    setPickerItem(item);
  };

  const handleQuickVariantAdd = (payload: {
    item: MenuItem;
    sizeId: string;
    sizeLabel: string;
    basePrice: number;
    flavor?: FlavorOption;
    quantity: number;
  }) => {
    const lineId = buildLineId(
      payload.item.id,
      payload.sizeId,
      payload.flavor?.id,
      []
    );

    setCart((prev) => {
      const existing = prev.find((line) => line.lineId === lineId);
      if (existing) {
        return prev.map((line) =>
          line.lineId === lineId
            ? { ...line, quantity: line.quantity + payload.quantity }
            : line
        );
      }
      return [
        ...prev,
        {
          lineId,
          itemId: payload.item.id,
          name: payload.item.name,
          image: payload.item.image,
          category: payload.item.category,
          sizeId: payload.sizeId,
          sizeLabel: payload.sizeLabel,
          basePrice: payload.basePrice,
          flavorId: payload.flavor?.id,
          flavorLabel: payload.flavor?.label,
          flavorPrice: payload.flavor?.priceDelta ?? 0,
          selectedExtras: [],
          quantity: payload.quantity,
        },
      ];
    });

    const variantLabel = payload.flavor
      ? `${payload.sizeLabel}, ${payload.flavor.label}`
      : payload.sizeLabel;

    setPickerItem(null);
    setToast({
      message: `Added ${payload.quantity}× ${payload.item.shortName} (${variantLabel})`,
      undo: () => {
        setCart((prev) =>
          prev
            .map((line) =>
              line.lineId === lineId
                ? { ...line, quantity: line.quantity - payload.quantity }
                : line
            )
            .filter((line) => line.quantity > 0)
        );
        setToast(null);
      },
    });
  };

  const handleUpdateQuantity = (lineId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((line) =>
          line.lineId === lineId ? { ...line, quantity: line.quantity + delta } : line
        )
        .filter((line) => line.quantity > 0)
    );
  };

  const handleRemoveLine = (lineId: string) => {
    setCart((prev) => prev.filter((line) => line.lineId !== lineId));
  };

  const handleOrderConfirmed = (record: OrderRecord) => {
    setOrderHistory((prev) => [record, ...prev].slice(0, 15));
  };

  const handleNavigateTab = (tab: NavTab) => {
    navigate({ page: tab });
  };

  const activeItem =
    route.page === 'details'
      ? MENU_ITEMS.find((i) => i.id === route.itemId) ?? MENU_ITEMS[0]
      : MENU_ITEMS[0];

  const editingLine =
    route.page === 'details' && route.editLineId
      ? cart.find((l) => l.lineId === route.editLineId)
      : undefined;

  return (
    <>
      {(route.page === 'home' || route.page === 'browse' || route.page === 'saved') && (
        <MainMenuView
          mode={route.page}
          items={MENU_ITEMS}
          cart={cart}
          favoriteIds={favoriteIds}
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
          onToggleFavorite={handleToggleFavorite}
          onSelectItem={(itemId) => navigate({ page: 'details', itemId })}
          onQuickAdd={handleOpenVariantPicker}
          onNavigateTab={handleNavigateTab}
        />
      )}

      {route.page === 'kitchen' && (
        <KitchenInfoView
          savedCount={favoriteIds.length}
          isDark={isDark}
          orderHistory={orderHistory}
          onToggleTheme={() => setIsDark((d) => !d)}
          onBack={() => navigate({ page: 'home' })}
          onNavigateTab={handleNavigateTab}
        />
      )}

      {route.page === 'details' && (
        <ProductDetailsView
          item={activeItem}
          isFavorite={favoriteIds.includes(activeItem.id)}
          editingLine={editingLine}
          onToggleFavorite={handleToggleFavorite}
          onBackToMenu={() =>
            navigate(editingLine ? { page: 'cart' } : { page: 'home' })
          }
          onSubmitOrder={handleSubmitOrder}
        />
      )}

      {route.page === 'cart' && (
        <SelectedItemsView
          items={cart}
          onBackToMenu={() => navigate({ page: 'home' })}
          onEditLine={(line) =>
            navigate({ page: 'details', itemId: line.itemId, editLineId: line.lineId })
          }
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveLine={handleRemoveLine}
          onClearCart={() => setCart([])}
          onOrderConfirmed={handleOrderConfirmed}
        />
      )}

      {route.page !== 'cart' && (
        <FloatingCartButton
          count={cartCount}
          onClick={() => navigate({ page: 'cart' })}
        />
      )}

      {pickerItem && (
        <QuickVariantModal
          item={pickerItem}
          onClose={() => setPickerItem(null)}
          onAddToOrder={handleQuickVariantAdd}
          onOpenFullDetails={(itemId) => {
            setPickerItem(null);
            navigate({ page: 'details', itemId });
          }}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-[max(1rem,env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2rem)] rounded-2xl sm:rounded-full bg-on-surface text-surface px-4 py-2.5 font-label text-[13px] font-medium shadow-lg animate-surface-in flex items-center gap-3 text-center"
        >
          <span>{toast.message}</span>
          {toast.undo && (
            <button
              type="button"
              onClick={toast.undo}
              className="font-semibold underline underline-offset-2 text-primary-soft hover:opacity-80 cursor-pointer shrink-0"
            >
              Undo
            </button>
          )}
        </div>
      )}
    </>
  );
}
