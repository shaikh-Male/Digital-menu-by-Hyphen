import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Ban,
  Check,
  ChevronDown,
  ChevronUp,
  Heart,
  MapPin,
  Moon,
  Plus,
  Search,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import {
  CartItem,
  KITCHEN_INFO,
  MenuCategory,
  MenuItem,
  PICKUP_FEE,
  STANDARD_DELIVERY_FEE,
  formatPKR,
  getStartingPrice,
} from '../data/menu';
import { FoodImage } from './FoodImage';
import { FloatingNav, NavTab } from './FloatingNav';

type CategoryFilter = 'All' | MenuCategory;
type SortMode = 'popular' | 'price-asc' | 'price-desc';

interface MainMenuViewProps {
  mode: 'home' | 'browse' | 'saved';
  items: MenuItem[];
  cart: CartItem[];
  favoriteIds: string[];
  isDark: boolean;
  onToggleTheme: () => void;
  onToggleFavorite: (itemId: string) => void;
  onSelectItem: (itemId: string) => void;
  onQuickAdd: (item: MenuItem) => void;
  onNavigateTab: (tab: NavTab) => void;
}

const CATEGORY_CHIPS: CategoryFilter[] = [
  'All',
  'Deals',
  'Burgers',
  'Pizza',
  'Sides',
  'Drinks',
];

export function MainMenuView({
  mode,
  items,
  cart,
  favoriteIds,
  isDark,
  onToggleTheme,
  onToggleFavorite,
  onSelectItem,
  onQuickAdd,
  onNavigateTab,
}: MainMenuViewProps) {
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [query, setQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('popular');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [showAllDeals, setShowAllDeals] = useState(false);

  const qtyByItemId = useMemo(() => {
    const map: Record<string, number> = {};
    for (const line of cart) {
      map[line.itemId] = (map[line.itemId] ?? 0) + line.quantity;
    }
    return map;
  }, [cart]);

  const activeFilterCount =
    (sortMode !== 'popular' ? 1 : 0) + (inStockOnly ? 1 : 0);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((item) => {
      if (mode === 'saved' && !favoriteIds.includes(item.id)) return false;
      if (category !== 'All' && item.category !== category) return false;
      if (inStockOnly && !item.available) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.shortName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.ingredients.some((ing) => ing.toLowerCase().includes(q))
      );
    });

    const sorted = [...list];
    if (sortMode === 'price-asc') {
      sorted.sort((a, b) => getStartingPrice(a) - getStartingPrice(b));
    } else if (sortMode === 'price-desc') {
      sorted.sort((a, b) => getStartingPrice(b) - getStartingPrice(a));
    }
    return sorted;
  }, [items, mode, favoriteIds, category, inStockOnly, query, sortMode]);

  const popularItems = useMemo(
    () => items.filter((item) => item.popular),
    [items]
  );

  const recommendedItems = useMemo(
    () => items.filter((item) => item.recommended),
    [items]
  );

  const dealItems = useMemo(
    () => items.filter((item) => item.category === 'Deals'),
    [items]
  );

  const regularItems = useMemo(
    () => items.filter((item) => item.category !== 'Deals'),
    [items]
  );

  const isDefaultFilterState =
    category === 'All' &&
    !query.trim() &&
    sortMode === 'popular' &&
    !inStockOnly;

  const showHomeSections = mode === 'home' && isDefaultFilterState;
  const showBrowseDealsFirst = mode === 'browse' && isDefaultFilterState;

  const visibleDeals = showAllDeals ? dealItems : dealItems.slice(0, 4);
  const hiddenDealsCount = Math.max(0, dealItems.length - 4);

  const renderCard = (item: MenuItem) => {
    const isFav = favoriteIds.includes(item.id);
    const startingPrice = getStartingPrice(item);
    const inCartQty = qtyByItemId[item.id] ?? 0;

    return (
      <article
        key={item.id}
        className="group rounded-2xl bg-surface-container-lowest border border-outline-variant/70 p-2.5 sm:p-3.5 flex flex-col gap-2 sm:gap-2.5 shadow-[0_2px_10px_rgba(30,27,27,0.03)] transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md min-w-0"
      >
        {/* Top Row: Stock label + Heart */}
        <div className="flex items-center justify-between gap-1.5">
          <span
            className={`rounded-full px-2 py-0.5 font-label text-[10px] sm:text-[11px] font-medium whitespace-nowrap ${
              item.available
                ? 'bg-success-soft text-on-success-soft'
                : 'bg-error-soft text-on-error-soft'
            }`}
          >
            {item.available ? 'In Stock' : 'Sold Out'}
          </span>

          <button
            type="button"
            onClick={() => onToggleFavorite(item.id)}
            aria-label={
              isFav
                ? `Remove ${item.name} from favorites`
                : `Save ${item.name} to favorites`
            }
            aria-pressed={isFav}
            className="w-8 h-8 -mr-1 rounded-full flex items-center justify-center text-primary hover:bg-primary-soft transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-primary"
          >
            <Heart
              className="w-4 h-4"
              fill={isFav ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Centered Clean Product Photo */}
        <button
          type="button"
          onClick={() => onSelectItem(item.id)}
          aria-label={`View details for ${item.name}`}
          className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-surface-container-low cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
        >
          <FoodImage
            src={item.image}
            alt={item.name}
            className={`w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03] ${
              item.available ? '' : 'grayscale opacity-70'
            }`}
          />
        </button>

        {/* Item Title + Category / Prep time */}
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onSelectItem(item.id)}
            className="text-left w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-primary rounded"
          >
            <h3 className="font-title text-[14px] sm:text-[15px] font-semibold leading-snug text-on-surface group-hover:text-primary transition-colors truncate">
              {item.shortName}
            </h3>
          </button>
          <p className="font-label text-[11px] sm:text-[12px] text-on-surface-variant flex items-center gap-1 mt-0.5 truncate">
            <span>{item.category}</span>
            <span aria-hidden="true">·</span>
            <span>{item.available ? item.prepMinutes : item.availabilityNote ?? 'Unavailable'}</span>
          </p>
          {item.dealSummary && (
            <p className="font-label text-[10px] sm:text-[11px] text-primary/90 font-medium mt-0.5 truncate">
              {item.dealSummary}
            </p>
          )}
        </div>

        {/* Bottom Price + Add Button */}
        <div className="flex items-center justify-between gap-1.5 pt-0.5 mt-auto">
          <div className="min-w-0">
            <span className="block font-label text-[10px] text-on-surface-variant leading-none mb-0.5">
              From
            </span>
            <span className="block font-headline text-[13px] sm:text-[15px] font-bold text-on-surface tabular-nums whitespace-nowrap">
              {formatPKR(startingPrice)}
            </span>
          </div>

          {item.available ? (
            <button
              type="button"
              onClick={() => onQuickAdd(item)}
              aria-label={`Add ${item.name} to order`}
              title="Add to order"
              className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center hover:bg-primary-container transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <Plus className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
              {inCartQty > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-on-surface text-surface text-[10px] font-semibold flex items-center justify-center tabular-nums ring-2 ring-surface-container-lowest">
                  {inCartQty}
                </span>
              )}
            </button>
          ) : (
            <button
              type="button"
              disabled
              aria-label={`${item.name} is sold out`}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-surface-container text-outline flex items-center justify-center shrink-0 cursor-not-allowed"
            >
              <Ban className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <div className="w-full max-w-6xl mx-auto min-h-screen bg-surface flex flex-col animate-surface-in">
        {/* Sticky compact mobile header */}
        <header className="sticky top-0 z-30 bg-surface/92 backdrop-blur-md px-4 sm:px-8 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => onNavigateTab('kitchen')}
            className="flex items-center gap-2.5 sm:gap-3 text-left min-w-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-primary rounded-xl"
          >
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-surface-container-lowest shadow-sm border border-outline-variant/80 flex items-center justify-center text-primary shrink-0">
              <svg
                viewBox="0 0 24 24"
                className="w-5 h-5 fill-current"
                aria-hidden="true"
              >
                <path d="M12.5 2.2c.2 2.4-.9 4.2-2.2 5.7-1.1 1.2-2.1 2.3-2.1 4.1 0 .8.2 1.5.6 2.1-.6-.4-1.1-1.1-1.3-1.9-1 1.1-1.5 2.5-1.5 4C6 19.4 8.7 22 12 22s6-2.6 6-5.8c0-3.5-2.1-5.9-3.6-8.1-.9-1.4-1.7-3.1-1.9-5.9Z" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-nowrap">
                <span className="font-display text-[15px] sm:text-[16px] font-bold text-on-surface whitespace-nowrap truncate">
                  {KITCHEN_INFO.brand}
                </span>
                <span className="rounded-full bg-success-soft text-on-success-soft px-1.5 sm:px-2 py-0.5 font-label text-[10px] sm:text-[11px] font-medium whitespace-nowrap shrink-0">
                  {KITCHEN_INFO.isOpen ? 'Open' : 'Closed'}
                </span>
              </div>
              <p className="font-label text-[11px] sm:text-[12px] text-on-surface-variant truncate">
                {KITCHEN_INFO.area} · {KITCHEN_INFO.hoursShort}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-surface-container-lowest shadow-sm border border-outline-variant/80 flex items-center justify-center text-on-surface hover:bg-primary-soft transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-primary"
          >
            {isDark ? (
              <Sun className="w-[18px] h-[18px]" aria-hidden="true" />
            ) : (
              <Moon className="w-[18px] h-[18px]" aria-hidden="true" />
            )}
          </button>
        </header>

        <main className="px-4 sm:px-8 pt-2 pb-[max(7rem,calc(env(safe-area-inset-bottom)+6rem))] flex-1 flex flex-col gap-5">
          {/* Display Headline */}
          <div>
            {mode === 'saved' ? (
              <h1 className="type-display-lg text-on-surface text-balance">
                Your Saved <span className="text-primary">Favorites</span>
              </h1>
            ) : mode === 'browse' ? (
              <h1 className="type-display-lg text-on-surface text-balance">
                Explore Full <span className="text-primary">Menu</span>
              </h1>
            ) : (
              <h1 className="type-display-lg text-on-surface text-balance leading-[1.12]">
                Choose
                <br />
                Your Favorite <span className="text-primary">Food</span>
              </h1>
            )}
          </div>

          {/* Search + Filter Sliders Row */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <label className="relative flex-1">
                <Search
                  className="w-4 h-4 text-on-surface-variant absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search burgers, pizza, deals..."
                  aria-label="Search menu items"
                  className="w-full h-12 rounded-full bg-surface-container-lowest border border-outline-variant/80 pl-11 pr-10 text-[16px] sm:text-[13px] text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary shadow-[0_1px_4px_rgba(30,27,27,0.03)]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </label>

              <button
                type="button"
                onClick={() => setFiltersOpen((prev) => !prev)}
                aria-expanded={filtersOpen}
                aria-label="Toggle filter and sort options"
                className="relative w-12 h-12 rounded-full bg-primary text-on-primary shadow-sm flex items-center justify-center hover:bg-primary-container transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <SlidersHorizontal className="w-5 h-5" aria-hidden="true" />
                {activeFilterCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-on-surface text-surface text-[10px] font-semibold flex items-center justify-center tabular-nums">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>

            {filtersOpen && (
              <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-surface-in">
                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-[12px] font-semibold text-on-surface">
                    Sort by
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        ['popular', 'Popular'],
                        ['price-asc', 'Price: Low to High'],
                        ['price-desc', 'Price: High to Low'],
                      ] as const
                    ).map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setSortMode(value)}
                        className={`min-h-[36px] rounded-full px-3.5 py-1.5 font-label text-[12px] font-medium transition-colors cursor-pointer ${
                          sortMode === value
                            ? 'bg-primary text-on-primary'
                            : 'bg-surface text-on-surface hover:bg-primary-soft'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => setInStockOnly((v) => !v)}
                    aria-pressed={inStockOnly}
                    className={`min-h-[36px] inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-label text-[12px] font-medium border transition-colors cursor-pointer ${
                      inStockOnly
                        ? 'bg-success-soft text-on-success-soft border-success/30'
                        : 'bg-surface text-on-surface border-outline-variant'
                    }`}
                  >
                    {inStockOnly && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                    In stock only
                  </button>

                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setSortMode('popular');
                        setInStockOnly(false);
                      }}
                      className="font-label text-[12px] font-semibold text-primary hover:text-primary-container cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Horizontal Category Pills with hidden scrollbar & snap */}
          <div
            className="flex items-center gap-2 sm:gap-2.5 overflow-x-auto no-scrollbar snap-x pb-1 -mx-4 px-4 sm:mx-0 sm:px-0"
            role="tablist"
            aria-label="Filter by category"
          >
            {CATEGORY_CHIPS.map((chip) => {
              const active = category === chip;
              return (
                <button
                  key={chip}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(chip)}
                  className={`snap-start min-h-[40px] rounded-full px-5 py-2 font-label text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                    active
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'bg-surface-container-lowest text-on-surface border border-outline-variant/70 hover:bg-primary-soft'
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>

          {/* Main Sections vs Filtered Grid */}
          {showHomeSections ? (
            <>
              {/* Popular Food Section */}
              <section className="flex flex-col gap-3" aria-labelledby="popular-heading">
                <div className="flex items-center justify-between">
                  <h2 id="popular-heading" className="type-title-lg text-on-surface">
                    Popular Food
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('browse')}
                    className="min-h-[36px] font-label text-[13px] font-semibold text-primary hover:text-primary-container transition-colors cursor-pointer whitespace-nowrap"
                  >
                    See All
                  </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
                  {popularItems.map(renderCard)}
                </div>
              </section>

              {/* Recommended Section */}
              <section className="flex flex-col gap-3 pt-1" aria-labelledby="recommended-heading">
                <div className="flex items-center justify-between">
                  <h2 id="recommended-heading" className="type-title-lg text-on-surface">
                    Recommended
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('browse')}
                    className="min-h-[36px] font-label text-[13px] font-semibold text-primary hover:text-primary-container transition-colors cursor-pointer whitespace-nowrap"
                  >
                    See All
                  </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
                  {recommendedItems.map(renderCard)}
                </div>
              </section>

              {/* Kitchen Info Footer Card */}
              <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/70 p-4 sm:p-5 flex flex-col gap-3.5 mt-1 shadow-[0_2px_10px_rgba(30,27,27,0.03)]">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-soft text-primary flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="type-title-md text-on-surface">
                      {KITCHEN_INFO.streetAddress}
                    </h2>
                    <p className="type-body-md text-on-surface-variant mt-0.5 tabular-nums">
                      {KITCHEN_INFO.fulfillmentNote} · Pickup {formatPKR(PICKUP_FEE)} · Delivery{' '}
                      {formatPKR(STANDARD_DELIVERY_FEE)}
                    </p>
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('kitchen')}
                    className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-full bg-primary-soft text-primary px-5 py-2 font-label text-[13px] font-semibold hover:bg-primary hover:text-on-primary transition-colors cursor-pointer"
                  >
                    Kitchen Info
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </section>
            </>
          ) : showBrowseDealsFirst ? (
            <>
              {/* Deals Section First on See All / Browse */}
              <section className="flex flex-col gap-3" aria-labelledby="deals-heading">
                <div className="flex items-center justify-between gap-2">
                  <h2 id="deals-heading" className="type-title-lg text-on-surface">
                    Top Deals ({dealItems.length})
                  </h2>
                  {hiddenDealsCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowAllDeals((prev) => !prev)}
                      aria-expanded={showAllDeals}
                      className="min-h-[36px] inline-flex items-center gap-1 font-label text-[13px] font-semibold text-primary hover:text-primary-container transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {showAllDeals ? (
                        <>
                          Show Less
                          <ChevronUp className="w-4 h-4" aria-hidden="true" />
                        </>
                      ) : (
                        <>
                          See More
                          <ChevronDown className="w-4 h-4" aria-hidden="true" />
                        </>
                      )}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
                  {visibleDeals.map(renderCard)}
                </div>

                {hiddenDealsCount > 0 && (
                  <div className="flex justify-center pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAllDeals((prev) => !prev)}
                      aria-expanded={showAllDeals}
                      className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface hover:border-primary hover:text-primary px-6 py-2 font-label text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {showAllDeals ? (
                        <>
                          Show Less Deals
                          <ChevronUp className="w-4 h-4" aria-hidden="true" />
                        </>
                      ) : (
                        <>
                          See More Deals ({hiddenDealsCount})
                          <ChevronDown className="w-4 h-4" aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </section>

              {/* Full Menu Items Below Deals */}
              <section
                className="flex flex-col gap-3 pt-2 border-t border-outline-variant/60"
                aria-labelledby="full-menu-heading"
              >
                <div className="flex items-center justify-between">
                  <h2 id="full-menu-heading" className="type-title-lg text-on-surface">
                    Menu Items ({regularItems.length})
                  </h2>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                  {regularItems.map(renderCard)}
                </div>
              </section>
            </>
          ) : (
            <section className="flex flex-col gap-3.5" aria-label="Menu results">
              <div className="flex items-center justify-between">
                <h2 className="type-title-lg text-on-surface">
                  {mode === 'saved'
                    ? `Saved Items (${filteredItems.length})`
                    : category === 'All'
                    ? `All Items (${filteredItems.length})`
                    : `${category} (${filteredItems.length})`}
                </h2>
                {(category !== 'All' || query || activeFilterCount > 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      setCategory('All');
                      setQuery('');
                      setSortMode('popular');
                      setInStockOnly(false);
                    }}
                    className="font-label text-[12px] font-semibold text-primary hover:text-primary-container cursor-pointer"
                  >
                    Clear filters
                  </button>
                )}
              </div>

              {filteredItems.length === 0 ? (
                <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/60 p-10 text-center flex flex-col items-center gap-3">
                  <p className="type-title-lg text-on-surface">
                    {mode === 'saved'
                      ? 'No saved favorites yet'
                      : 'No dishes match your filters'}
                  </p>
                  <p className="type-body-md text-on-surface-variant max-w-sm">
                    {mode === 'saved'
                      ? 'Tap the heart on any burger, side, or shake to save it for quick ordering.'
                      : 'Try clearing your search or picking another category.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCategory('All');
                      setQuery('');
                      setSortMode('popular');
                      setInStockOnly(false);
                      if (mode === 'saved') onNavigateTab('home');
                    }}
                    className="rounded-full bg-primary text-on-primary px-5 py-2.5 font-label text-[13px] font-semibold hover:bg-primary-container transition-colors cursor-pointer"
                  >
                    Browse menu
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                  {filteredItems.map(renderCard)}
                </div>
              )}
            </section>
          )}
        </main>
      </div>

      <FloatingNav
        active={mode}
        savedCount={favoriteIds.length}
        onSelect={onNavigateTab}
      />
    </div>
  );
}
