// Brew & Hearth Cafe data. Edit this file to change the menu, prices or offers.
window.CafeApp = window.CafeApp || {};

CafeApp.data = {
  // The first category shows everything
  categories: ['ALL', 'COFFEE', 'TEA & MATCHA', 'COLD BREWS', 'BAKERY & BITES'],
  // Items in this category get the Warmed Up / Room Temperature choice
  bakeryCategory: 'BAKERY & BITES',

  // To add an item, copy one block. "image" is the Unsplash photo ID.
  // "icedOnly: true" removes the Hot option.
  items: [
    {
      name: 'Classic Espresso',
      category: 'COFFEE',
      price: 120,
      ingredients: 'Double shot of dark-roast arabica',
      image: '1510707577719-ae7c14805e3a',
      icon: '☕',
    },
    {
      name: 'Cappuccino',
      category: 'COFFEE',
      price: 180,
      ingredients: 'Espresso, steamed milk, thick foam',
      image: '1572442388796-11668a67e53d',
      icon: '☕',
    },
    {
      name: 'Cafe Latte',
      category: 'COFFEE',
      price: 190,
      ingredients: 'Espresso, silky steamed milk',
      image: '1561882468-9110e03e0f78',
      icon: '☕',
    },
    {
      name: 'Matcha Latte',
      category: 'TEA & MATCHA',
      price: 230,
      ingredients: 'Stone-ground matcha, milk',
      image: '1515823064-d6e0c04616a7',
      icon: '🍵',
    },
    {
      name: 'Masala Chai',
      category: 'TEA & MATCHA',
      price: 110,
      ingredients: 'Assam tea, ginger, cardamom, milk',
      image: '1544787219-7f47ccb76574',
      icon: '🍵',
    },
    {
      name: 'Lemon Iced Tea',
      category: 'TEA & MATCHA',
      price: 150,
      ingredients: 'Black tea, lemon, mint',
      image: '1556679343-c7306c1976bc',
      icon: '🍋',
      icedOnly: true,
    },
    {
      name: 'Slow Cold Brew',
      category: 'COLD BREWS',
      price: 220,
      ingredients: 'Coffee steeped for 18 hours',
      image: '1461023058943-07fcbe16d735',
      icon: '🧊',
      icedOnly: true,
    },
    {
      name: 'Iced Mocha',
      category: 'COLD BREWS',
      price: 240,
      ingredients: 'Cold brew, chocolate, milk, ice',
      image: '1517701550927-30cf4ba1dba5',
      icon: '🧊',
      icedOnly: true,
    },
    {
      name: 'Butter Croissant',
      category: 'BAKERY & BITES',
      price: 160,
      ingredients: 'Laminated dough, cultured butter',
      image: '1555507036-ab1f4038808a',
      icon: '🥐',
    },
    {
      name: 'Cinnamon Roll',
      category: 'BAKERY & BITES',
      price: 180,
      ingredients: 'Soft dough, cinnamon, cream cheese icing',
      image: '1509365465985-25d11c17e812',
      icon: '🍥',
    },
    {
      name: 'Blueberry Muffin',
      category: 'BAKERY & BITES',
      price: 140,
      ingredients: 'Blueberries, vanilla, crumb topping',
      image: '1607958996333-41aef7caefaa',
      icon: '🧁',
    },
    {
      name: 'Walnut Brownie',
      category: 'BAKERY & BITES',
      price: 170,
      ingredients: 'Dark chocolate, roasted walnuts',
      image: '1564355808539-22fda35bed7e',
      icon: '🍫',
    },
  ],

  // Names must match item names exactly
  bestSellers: ['Cappuccino', 'Masala Chai', 'Slow Cold Brew', 'Cinnamon Roll'],

  // Extra cost in rupees
  sizes: {
    Regular: 0,
    Medium: 40,
    Large: 80,
  },
  milks: {
    'Whole Milk': 0,
    'Oat Milk': 30,
    'Almond Milk': 30,
    'Skim Milk': 0,
  },
  addons: {
    'Extra Espresso Shot': 50,
    'Whipped Cream': 35,
    'Vanilla Syrup': 30,
    'Caramel Drizzle': 30,
    'Cinnamon Dusting': 15,
  },
  bakeryAddons: ['Whipped Cream', 'Caramel Drizzle', 'Cinnamon Dusting'],
  sweetness: ['Regular', 'Less Sugar', 'No Sugar'],

  // Tip chips (percent)
  tips: { 'No Tip': 0, '5%': 5, '10%': 10, '15%': 15 },

  // "percent" takes a % off; "flat" takes rupees off.
  // The subtotal must be above "above" for the code to work.
  promoCodes: {
    BREW10: { type: 'percent', value: 10, above: 0 },
    HEARTH50: { type: 'flat', value: 50, above: 250 },
  },

  gstRate: 0.05,
  paymentIcons: { UPI: '📱', Card: '💳', Cash: '💵' },
};

// Small helpers shared by the other files
CafeApp.utils = {
  find: (selector) => document.querySelector(selector),
  money: (amount) => '₹' + amount.toFixed(2),
  round: (amount) => Math.round(amount * 100) / 100,
  escape: (text) =>
    String(text).replace(/[&<>"']/g, (char) => '&#' + char.charCodeAt(0) + ';'),
};
