import { Heart, Home, LayoutGrid, Store } from 'lucide-react';

export type NavTab = 'home' | 'browse' | 'saved' | 'kitchen';

interface FloatingNavProps {
  active: NavTab;
  savedCount: number;
  onSelect: (tab: NavTab) => void;
}

export function FloatingNav({ active, savedCount, onSelect }: FloatingNavProps) {
  const items: { id: NavTab; label: string; Icon: typeof Home }[] = [
    { id: 'home', label: 'Home', Icon: Home },
    { id: 'browse', label: 'Menu', Icon: LayoutGrid },
    {
      id: 'saved',
      label: savedCount > 0 ? `Saved (${savedCount})` : 'Saved',
      Icon: Heart,
    },
    { id: 'kitchen', label: 'Kitchen', Icon: Store },
  ];

  return (
    <div className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-[360px]">
      <nav
        aria-label="Primary navigation"
        className="bg-primary text-on-primary rounded-full shadow-[0_12px_28px_rgba(112,0,3,0.34)] ring-1 ring-white/10 px-3 py-1.5 grid grid-cols-4 items-center"
      >
        {items.map(({ id, label, Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              aria-label={label}
              aria-current={isActive ? 'page' : undefined}
              className="relative flex flex-col items-center justify-center min-h-[44px] py-1.5 rounded-full transition-opacity cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Icon
                className={`w-[22px] h-[22px] transition-opacity ${
                  isActive ? 'opacity-100' : 'opacity-75 hover:opacity-100'
                }`}
                strokeWidth={isActive ? 2.25 : 1.9}
                aria-hidden="true"
              />
              <span
                className={`mt-1 w-1.5 h-1.5 rounded-full bg-white transition-opacity ${
                  isActive ? 'opacity-100' : 'opacity-0'
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </nav>
    </div>
  );
}
