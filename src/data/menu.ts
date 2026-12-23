export type MenuCategory = 'Burgers' | 'Pizza' | 'Deals' | 'Sides' | 'Drinks';

export interface SizeOption {
  id: string;
  label: string;
  price: number;
}

export interface FlavorOption {
  id: string;
  label: string;
  priceDelta?: number;
}

export interface ExtraOption {
  id: string;
  label: string;
  price: number;
  kind: 'addon' | 'preference';
}

export interface MenuItem {
  id: string;
  name: string;
  shortName: string;
  category: MenuCategory;
  available: boolean;
  availabilityNote?: string;
  popular?: boolean;
  recommended?: boolean;
  dealSummary?: string;
  prepMinutes: string;
  description: string;
  image: string;
  imageMood: 'burgundy' | 'neutral';
  ingredients: string[];
  dietaryTags: string[];
  sizes: SizeOption[];
  defaultSizeId: string;
  flavors?: FlavorOption[];
  defaultFlavorId?: string;
  extras: ExtraOption[];
}

export interface CartItem {
  lineId: string;
  itemId: string;
  name: string;
  image: string;
  category: MenuCategory;
  sizeId: string;
  sizeLabel: string;
  basePrice: number;
  flavorId?: string;
  flavorLabel?: string;
  flavorPrice?: number;
  selectedExtras: ExtraOption[];
  quantity: number;
}

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  fulfillment: 'pickup' | 'delivery';
  customerName: string;
  phone: string;
  address: string;
  notes: string;
  subtotal: number;
  serviceFee: number;
  total: number;
  itemCount: number;
  whatsappMessage: string;
}

export const PICKUP_FEE = 10;
export const STANDARD_DELIVERY_FEE = 150;

export const KITCHEN_INFO = {
  brand: 'Ember & Bun',
  area: 'Gulberg III, Lahore',
  streetAddress: '24-B MM Alam Road, Gulberg III',
  cityLine: 'Lahore, Pakistan',
  hoursShort: 'Until 11:30 PM',
  hoursFull: 'Mon – Sun · 12:30 PM – 11:30 PM',
  prepRange: '15–20 min prep',
  fulfillmentNote: 'Dine-in & WhatsApp Pickup · 15–20 min prep',
  whatsappNumber: '923001234567',
  displayPhone: '+92 300 1234567',
  isOpen: true,
  halalNote: '100% Zabihah Halal chuck beef & fresh buttermilk chicken.',
};

export const MENU_ITEMS: MenuItem[] = [
  // ——— BURGERS ———
  {
    id: 'double-smash-burger',
    name: 'Double Smash Burger',
    shortName: 'Double Smash',
    category: 'Burgers',
    available: true,
    popular: true,
    prepMinutes: '15 min',
    description:
      'Two seared chuck beef patties smashed crisp on a flat-top griddle, layered with aged cheddar, caramelized onions, pickles, and smoky house burger sauce on a toasted brioche bun.',
    image: '/src/assets/images/burger_double_smash_1798025980698.jpg',
    imageMood: 'burgundy',
    ingredients: [
      'Halal Beef Patty',
      'Aged Cheddar',
      'Brioche Bun',
      'Iceberg Lettuce',
      'Smoky Sauce',
    ],
    dietaryTags: ['Halal', 'Contains Dairy', 'Contains Gluten', 'Contains Egg'],
    sizes: [
      { id: 'single', label: 'Single', price: 650 },
      { id: 'double', label: 'Double', price: 850 },
      { id: 'triple', label: 'Triple', price: 1100 },
    ],
    defaultSizeId: 'double',
    flavors: [
      { id: 'classic-smoky', label: 'Classic Smoky' },
      { id: 'fiery-chipotle', label: 'Fiery Chipotle' },
      { id: 'garlic-herb', label: 'Garlic Herb' },
      { id: 'peppercorn-bbq', label: 'Peppercorn BBQ', priceDelta: 60 },
    ],
    defaultFlavorId: 'classic-smoky',
    extras: [
      { id: 'extra-cheddar', label: 'Extra Aged Cheddar', price: 120, kind: 'addon' },
      { id: 'crispy-jalapenos', label: 'Crispy Jalapenos', price: 80, kind: 'addon' },
      { id: 'no-pickles', label: 'No Pickles', price: 0, kind: 'preference' },
      { id: 'no-onions', label: 'No Caramelized Onions', price: 0, kind: 'preference' },
    ],
  },
  {
    id: 'nashville-hot-chicken',
    name: 'Nashville Hot Chicken',
    shortName: 'Crispy Zinger',
    category: 'Burgers',
    available: true,
    popular: true,
    prepMinutes: '16 min',
    description:
      'Buttermilk-brined chicken thigh fried crisp and brushed with smoky cayenne chili oil, stacked with crunchy purple cabbage slaw, thick dill pickles, and tangy comeback sauce on toasted brioche.',
    image: '/src/assets/images/burger_nashville_chicken_1798025981114.jpg',
    imageMood: 'neutral',
    ingredients: [
      'Crispy Chicken Thigh',
      'Cayenne Glaze',
      'Purple Slaw',
      'Dill Pickles',
      'Comeback Sauce',
    ],
    dietaryTags: ['Halal', 'Spicy', 'Contains Dairy', 'Contains Gluten'],
    sizes: [
      { id: 'small', label: 'Small', price: 780 },
      { id: 'medium', label: 'Medium', price: 820 },
      { id: 'large', label: 'Large', price: 960 },
    ],
    defaultSizeId: 'medium',
    flavors: [
      { id: 'mild', label: 'Mild Classic' },
      { id: 'nashville-hot', label: 'Nashville Hot' },
      { id: 'honey-chili', label: 'Honey Chili' },
      { id: 'peri-peri', label: 'Peri Peri' },
    ],
    defaultFlavorId: 'nashville-hot',
    extras: [
      { id: 'extra-slaw', label: 'Extra House Slaw', price: 90, kind: 'addon' },
      { id: 'cheddar-slice', label: 'Melted Cheddar Slice', price: 110, kind: 'addon' },
      { id: 'no-pickles', label: 'No Pickles', price: 0, kind: 'preference' },
    ],
  },
  {
    id: 'truffle-mushroom-melt',
    name: 'Truffle Mushroom Melt',
    shortName: 'Mushroom Melt',
    category: 'Burgers',
    available: true,
    recommended: true,
    prepMinutes: '18 min',
    description:
      'Juicy seared chuck beef patty crowned with thyme-roasted cremini mushrooms, melted Swiss cheese, caramelized shallots, and roasted garlic aioli on a warm sesame brioche bun.',
    image: '/src/assets/images/burger_truffle_mushroom_1798025983227.jpg',
    imageMood: 'neutral',
    ingredients: [
      'Halal Beef Patty',
      'Cremini Mushrooms',
      'Swiss Cheese',
      'Caramelized Shallots',
      'Garlic Aioli',
    ],
    dietaryTags: ['Halal', 'Contains Dairy', 'Contains Gluten'],
    sizes: [
      { id: 'single', label: 'Single', price: 890 },
      { id: 'double', label: 'Double', price: 1140 },
      { id: 'combo', label: 'With Fries', price: 1290 },
    ],
    defaultSizeId: 'single',
    flavors: [
      { id: 'truffle-herb', label: 'Truffle Herb' },
      { id: 'black-pepper', label: 'Black Pepper' },
      { id: 'smoky-garlic', label: 'Smoky Garlic' },
    ],
    defaultFlavorId: 'truffle-herb',
    extras: [
      { id: 'extra-mushroom', label: 'Extra Roasted Mushrooms', price: 140, kind: 'addon' },
      { id: 'extra-swiss', label: 'Extra Swiss Cheese', price: 130, kind: 'addon' },
      { id: 'no-shallots', label: 'No Shallots', price: 0, kind: 'preference' },
    ],
  },

  // ——— PIZZA (Temporary Preview) ———
  {
    id: 'pepperoni-pizza',
    name: 'Pepperoni Artisan Pizza',
    shortName: 'Pepperoni Pizza',
    category: 'Pizza',
    available: true,
    popular: true,
    prepMinutes: '20 min',
    description:
      'Hand-stretched blistered sourdough crust baked golden with rich tomato basil sauce, bubbly mozzarella, curled beef pepperoni, and fresh basil leaves.',
    image: '/src/assets/images/pizza_pepperoni_preview_1798029545074.jpg',
    imageMood: 'burgundy',
    ingredients: [
      'Hand-Stretched Dough',
      'Mozzarella',
      'Beef Pepperoni',
      'San Marzano Sauce',
      'Fresh Basil',
    ],
    dietaryTags: ['Halal', 'Contains Dairy', 'Contains Gluten'],
    sizes: [
      { id: 'small', label: 'Small 8"', price: 950 },
      { id: 'medium', label: 'Medium 10"', price: 1450 },
      { id: 'large', label: 'Large 13"', price: 1950 },
    ],
    defaultSizeId: 'medium',
    flavors: [
      { id: 'pepperoni', label: 'Pepperoni Classic' },
      { id: 'chicken-tikka', label: 'Chicken Tikka' },
      { id: 'smoky-fajita', label: 'Smoky Fajita' },
      { id: 'bbq-ranch', label: 'BBQ Ranch' },
      { id: 'crown-crust', label: 'Crown Crust', priceDelta: 150 },
    ],
    defaultFlavorId: 'pepperoni',
    extras: [
      { id: 'extra-mozzarella', label: 'Extra Mozzarella', price: 160, kind: 'addon' },
      { id: 'jalapenos', label: 'Jalapeno Topping', price: 90, kind: 'addon' },
      { id: 'black-olives', label: 'Black Olives', price: 90, kind: 'addon' },
      { id: 'thin-crust', label: 'Thin Crust', price: 0, kind: 'preference' },
      { id: 'no-onions', label: 'No Onions', price: 0, kind: 'preference' },
    ],
  },

  // ——— SIDES ———
  {
    id: 'glazed-fiery-wings',
    name: 'Glazed Fiery Wings',
    shortName: 'Fiery Wings',
    category: 'Sides',
    available: true,
    popular: true,
    prepMinutes: '14 min',
    description:
      'Crispy twice-fried chicken wings coated in a glossy smoky burgundy chili glaze, garnished with toasted sesame seeds and fresh chopped chives. Served with cool ranch dip.',
    image: '/src/assets/images/sides_spicy_wings_1798025983754.jpg',
    imageMood: 'neutral',
    ingredients: [
      'Chicken Wings',
      'Burgundy Chili Glaze',
      'Toasted Sesame',
      'Fresh Chives',
      'House Ranch',
    ],
    dietaryTags: ['Halal', 'Spicy', 'Contains Sesame', 'Contains Dairy'],
    sizes: [
      { id: '6pc', label: 'Small · 6pc', price: 690 },
      { id: '9pc', label: 'Medium · 9pc', price: 960 },
      { id: '12pc', label: 'Large · 12pc', price: 1220 },
    ],
    defaultSizeId: '6pc',
    flavors: [
      { id: 'burgundy-chili', label: 'Burgundy Chili' },
      { id: 'smoky-bbq', label: 'Smoky BBQ' },
      { id: 'honey-garlic', label: 'Honey Garlic' },
      { id: 'peri-peri', label: 'Peri Peri' },
    ],
    defaultFlavorId: 'burgundy-chili',
    extras: [
      { id: 'extra-ranch', label: 'Extra Ranch Dip', price: 70, kind: 'addon' },
      { id: 'extra-glaze', label: 'Extra Chili Glaze', price: 80, kind: 'addon' },
      { id: 'sauce-side', label: 'Sauce on the Side', price: 0, kind: 'preference' },
    ],
  },
  {
    id: 'ember-loaded-fries',
    name: 'Ember Loaded Fries',
    shortName: 'Loaded Fries',
    category: 'Sides',
    available: true,
    recommended: true,
    prepMinutes: '10 min',
    description:
      'Golden skin-on crispy fries tossed in sea salt and smoked paprika, finished with warm aged cheddar cheese sauce, house burger drizzle, crispy jalapenos, and fresh scallions.',
    image: '/src/assets/images/sides_loaded_fries_1798025982094.jpg',
    imageMood: 'neutral',
    ingredients: [
      'Skin-On Fries',
      'Cheddar Sauce',
      'Smoky Drizzle',
      'Crispy Jalapenos',
      'Fresh Scallions',
    ],
    dietaryTags: ['Vegetarian', 'Spicy', 'Contains Dairy'],
    sizes: [
      { id: 'small', label: 'Small', price: 450 },
      { id: 'medium', label: 'Medium', price: 620 },
      { id: 'large', label: 'Large', price: 850 },
    ],
    defaultSizeId: 'small',
    flavors: [
      { id: 'smoky-cheddar', label: 'Smoky Cheddar' },
      { id: 'jalapeno-fiery', label: 'Jalapeno Fiery' },
      { id: 'garlic-herb', label: 'Garlic Herb' },
      { id: 'bbq-ranch', label: 'BBQ Ranch' },
    ],
    defaultFlavorId: 'smoky-cheddar',
    extras: [
      { id: 'beef-crumbles', label: 'Smash Beef Crumbles', price: 220, kind: 'addon' },
      { id: 'extra-cheese', label: 'Extra Cheddar Sauce', price: 100, kind: 'addon' },
      { id: 'no-jalapenos', label: 'No Jalapenos', price: 0, kind: 'preference' },
    ],
  },

  // ——— DRINKS ———
  {
    id: 'salted-caramel-shake',
    name: 'Salted Caramel Shake',
    shortName: 'Caramel Shake',
    category: 'Drinks',
    available: true,
    recommended: true,
    prepMinutes: '5 min',
    description:
      'Hand-spun vanilla bean custard blended thick with house-simmered sea salt caramel, swirled inside a chilled glass and finished with soft whipped cream and golden caramel drizzle.',
    image: '/src/assets/images/drinks_salted_shake_1798025982503.jpg',
    imageMood: 'neutral',
    ingredients: [
      'Vanilla Custard',
      'Salted Caramel',
      'Whole Milk',
      'Whipped Cream',
      'Flaky Sea Salt',
    ],
    dietaryTags: ['Vegetarian', 'Contains Dairy', 'Gluten Free'],
    sizes: [
      { id: 'small', label: 'Small', price: 480 },
      { id: 'medium', label: 'Medium', price: 610 },
      { id: 'duo', label: 'Pack of 2', price: 920 },
    ],
    defaultSizeId: 'small',
    flavors: [
      { id: 'salted-caramel', label: 'Salted Caramel' },
      { id: 'dark-chocolate', label: 'Dark Chocolate' },
      { id: 'lotus-biscoff', label: 'Lotus Biscoff', priceDelta: 80 },
      { id: 'vanilla-bean', label: 'Vanilla Bean' },
    ],
    defaultFlavorId: 'salted-caramel',
    extras: [
      { id: 'espresso-shot', label: 'Espresso Shot', price: 120, kind: 'addon' },
      { id: 'extra-caramel', label: 'Extra Caramel Swirl', price: 60, kind: 'addon' },
      { id: 'no-whip', label: 'No Whipped Cream', price: 0, kind: 'preference' },
    ],
  },

  // ——— DEALS (Top 4 shown first in Browse / See All + See More for extra deals) ———
  {
    id: 'deal-solo-smash',
    name: 'Solo Smash Deal',
    shortName: 'Solo Smash Deal',
    category: 'Deals',
    available: true,
    recommended: true,
    dealSummary: '1 Burger · Loaded Fries · Thick Shake',
    prepMinutes: '18 min',
    description:
      'Complete meal for one: choose your signature burger flavor, served alongside golden cheddar jalapeno fries and a hand-spun chilled shake.',
    image: '/src/assets/images/deal_solo_combo_1798029543156.jpg',
    imageMood: 'burgundy',
    ingredients: [
      'Choice of Burger',
      'Loaded Cheddar Fries',
      'House Shake',
      'Dipping Sauce',
    ],
    dietaryTags: ['Halal', 'Contains Dairy', 'Contains Gluten'],
    sizes: [
      { id: 'regular', label: 'Regular', price: 1350 },
      { id: 'large', label: 'Large', price: 1650 },
      { id: 'xl', label: 'Big Feast', price: 1990 },
    ],
    defaultSizeId: 'regular',
    flavors: [
      { id: 'double-smash', label: 'Double Smash' },
      { id: 'crispy-zinger', label: 'Crispy Zinger' },
      { id: 'mushroom-melt', label: 'Mushroom Melt', priceDelta: 100 },
    ],
    defaultFlavorId: 'double-smash',
    extras: [
      { id: 'extra-cheddar', label: 'Extra Cheddar Sauce', price: 100, kind: 'addon' },
      { id: 'extra-dip', label: 'Extra Smoky Dip', price: 70, kind: 'addon' },
      { id: 'no-pickles', label: 'No Pickles', price: 0, kind: 'preference' },
    ],
  },
  {
    id: 'deal-pizza-party',
    name: 'Pizza Party Deal',
    shortName: 'Pizza Party Deal',
    category: 'Deals',
    available: true,
    dealSummary: '1 Pizza · 6pc Glazed Wings · Ranch Dip',
    prepMinutes: '22 min',
    description:
      'Freshly baked artisan pizza in your favorite flavor paired with a bowl of crispy glazed chicken wings and cool house ranch dip.',
    image: '/src/assets/images/deal_pizza_party_1798029545795.jpg',
    imageMood: 'burgundy',
    ingredients: [
      'Artisan Pizza',
      '6pc Glazed Wings',
      'House Ranch Dip',
      'Chili Flakes',
    ],
    dietaryTags: ['Halal', 'Contains Dairy', 'Contains Gluten'],
    sizes: [
      { id: 'small', label: 'Small', price: 1490 },
      { id: 'medium', label: 'Medium', price: 1990 },
      { id: 'large', label: 'Large', price: 2490 },
    ],
    defaultSizeId: 'medium',
    flavors: [
      { id: 'chicken-tikka', label: 'Chicken Tikka' },
      { id: 'pepperoni', label: 'Pepperoni Classic' },
      { id: 'smoky-fajita', label: 'Smoky Fajita' },
      { id: 'bbq-ranch', label: 'BBQ Ranch' },
    ],
    defaultFlavorId: 'chicken-tikka',
    extras: [
      { id: 'extra-cheese', label: 'Extra Mozzarella', price: 160, kind: 'addon' },
      { id: 'extra-ranch', label: 'Extra Ranch Dip', price: 70, kind: 'addon' },
      { id: 'sauce-side', label: 'Wings Sauce on Side', price: 0, kind: 'preference' },
    ],
  },
  {
    id: 'deal-duo-burgers',
    name: 'Duo Burger Feast',
    shortName: 'Duo Burger Feast',
    category: 'Deals',
    available: true,
    dealSummary: '2 Burgers · Sharing Fries · 2 Dips',
    prepMinutes: '20 min',
    description:
      'Built for two: pick your burger pairing with a sharing basket of crisp seasoned fries and two house dipping sauces.',
    image: '/src/assets/images/deal_duo_burgers_1798029544477.jpg',
    imageMood: 'neutral',
    ingredients: [
      '2 Signature Burgers',
      'Sharing Fries Basket',
      'Garlic Mayo Dip',
      'Ketchup Dip',
    ],
    dietaryTags: ['Halal', 'Contains Dairy', 'Contains Gluten'],
    sizes: [
      { id: 'regular', label: 'Regular', price: 1690 },
      { id: 'with-drinks', label: 'With 2 Shakes', price: 2190 },
      { id: 'large', label: 'Large Feast', price: 2490 },
    ],
    defaultSizeId: 'regular',
    flavors: [
      { id: 'smash-zinger', label: 'Smash + Zinger' },
      { id: 'double-smash-x2', label: '2x Double Smash' },
      { id: 'zinger-x2', label: '2x Crispy Zinger' },
    ],
    defaultFlavorId: 'smash-zinger',
    extras: [
      { id: 'extra-cheddar', label: 'Extra Cheese Slices (2)', price: 200, kind: 'addon' },
      { id: 'jalapenos', label: 'Side Jalapenos', price: 80, kind: 'addon' },
      { id: 'no-onions', label: 'No Onions', price: 0, kind: 'preference' },
    ],
  },
  {
    id: 'deal-family-box',
    name: 'Family Sharing Box',
    shortName: 'Family Box',
    category: 'Deals',
    available: true,
    dealSummary: 'Pizza · Wings · Loaded Fries · 3 Dips',
    prepMinutes: '25 min',
    description:
      'Our biggest table spread featuring a freshly sliced pizza, crispy glazed chicken wings, cheesy loaded fries, and three dipping cups.',
    image: '/src/assets/images/deal_family_box_1798029545073.jpg',
    imageMood: 'burgundy',
    ingredients: [
      'Sliced Artisan Pizza',
      'Glazed Chicken Wings',
      'Loaded Cheese Fries',
      '3 House Dips',
    ],
    dietaryTags: ['Halal', 'Contains Dairy', 'Contains Gluten'],
    sizes: [
      { id: 'medium', label: 'Medium Box', price: 2690 },
      { id: 'large', label: 'Large Box', price: 3290 },
      { id: 'xl', label: 'XL Box', price: 3890 },
    ],
    defaultSizeId: 'large',
    flavors: [
      { id: 'pepperoni-bbq', label: 'Pepperoni + BBQ Wings' },
      { id: 'tikka-fiery', label: 'Tikka + Fiery Wings' },
      { id: 'fajita-honey', label: 'Fajita + Honey Garlic' },
    ],
    defaultFlavorId: 'pepperoni-bbq',
    extras: [
      { id: 'extra-mozzarella', label: 'Extra Cheese Pull', price: 180, kind: 'addon' },
      { id: 'beef-crumbles', label: 'Fries Beef Crumbles', price: 220, kind: 'addon' },
      { id: 'extra-napkins', label: 'Extra Plates & Napkins', price: 0, kind: 'preference' },
    ],
  },
  {
    id: 'deal-snack-bundle',
    name: 'Late Night Snack Deal',
    shortName: 'Snack Bundle',
    category: 'Deals',
    available: true,
    dealSummary: 'Loaded Fries · Spicy Wings · 2 Shakes',
    prepMinutes: '16 min',
    description:
      'Craving something shareable? Dig into a full tray of cheesy jalapeno fries, glazed wings, and two thick chilled milkshakes.',
    image: '/src/assets/images/deal_snack_bundle_1798029544324.jpg',
    imageMood: 'neutral',
    ingredients: [
      'Loaded Cheddar Fries',
      'Glazed Chicken Wings',
      '2 Chilled Shakes',
      'Ranch Dip',
    ],
    dietaryTags: ['Halal', 'Spicy', 'Contains Dairy'],
    sizes: [
      { id: 'for-2', label: 'Small (For 2)', price: 1790 },
      { id: 'for-3', label: 'Medium (For 3)', price: 2390 },
      { id: 'for-4', label: 'Large (For 4)', price: 2890 },
    ],
    defaultSizeId: 'for-2',
    flavors: [
      { id: 'burgundy-chili', label: 'Burgundy Chili' },
      { id: 'smoky-bbq', label: 'Smoky BBQ' },
      { id: 'peri-peri', label: 'Peri Peri' },
    ],
    defaultFlavorId: 'burgundy-chili',
    extras: [
      { id: 'extra-ranch', label: 'Extra Ranch Dip', price: 70, kind: 'addon' },
      { id: 'no-jalapenos', label: 'No Jalapenos', price: 0, kind: 'preference' },
    ],
  },
  {
    id: 'deal-melt-combo',
    name: 'Mushroom Melt Combo',
    shortName: 'Melt Combo Deal',
    category: 'Deals',
    available: true,
    dealSummary: 'Mushroom Melt · Fries · Soft Drink',
    prepMinutes: '18 min',
    description:
      'Savory truffle mushroom melt paired with seasoned skin-on fries and a chilled drink—pick single, double, or large combo.',
    image: '/src/assets/images/burger_truffle_mushroom_1798025983227.jpg',
    imageMood: 'neutral',
    ingredients: [
      'Mushroom Melt Burger',
      'Seasoned Fries',
      'Chilled Soft Drink',
      'Garlic Aioli',
    ],
    dietaryTags: ['Halal', 'Contains Dairy', 'Contains Gluten'],
    sizes: [
      { id: 'small', label: 'Single', price: 1190 },
      { id: 'medium', label: 'Double', price: 1440 },
      { id: 'large', label: 'Big Meal', price: 1590 },
    ],
    defaultSizeId: 'small',
    flavors: [
      { id: 'truffle-herb', label: 'Truffle Herb' },
      { id: 'black-pepper', label: 'Black Pepper' },
      { id: 'smoky-garlic', label: 'Smoky Garlic' },
    ],
    defaultFlavorId: 'truffle-herb',
    extras: [
      { id: 'extra-swiss', label: 'Extra Swiss Cheese', price: 130, kind: 'addon' },
      { id: 'no-shallots', label: 'No Shallots', price: 0, kind: 'preference' },
    ],
  },
];

export function formatPKR(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString()}`;
}

export function getItemUnitPrice(
  basePrice: number,
  extras: ExtraOption[],
  flavorPrice = 0
): number {
  return (
    basePrice +
    flavorPrice +
    extras.reduce((sum, extra) => sum + extra.price, 0)
  );
}

export function getStartingPrice(item: MenuItem): number {
  return Math.min(...item.sizes.map((s) => s.price));
}
