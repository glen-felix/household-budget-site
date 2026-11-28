// data.js — the household's one seeded dataset.
//
// Every number Hearthbook shows is computed from this file (money.js does the
// sums), so the dashboard, the planner, the ledger and the bills page can
// never disagree with each other. The household: Maya and Daniel Rivera and
// their daughter June, in a two-bedroom flat on Maple Street. The month is
// November 2026 and "today" in the data is 28 November, so two days of the
// month are still to run. Amounts are dollars; a transaction's amount is
// always money out (income lives in `income`, not in the ledger).

export const HOUSEHOLD = {
  name: 'The Rivera household',
  members: 'Maya, Daniel and June (7)',
  monthLabel: 'November 2026',
  monthDays: 30,
  todayDay: 28,
  currency: 'USD',
};

// Take-home pay for the month, by earner. Total income is the sum.
export const INCOME = [
  { source: 'Daniel — design studio salary', amount: 3180, day: 1 },
  { source: 'Maya — school office salary', amount: 2060, day: 1 },
];

// The amount the household moves to savings on the last day of the month
// before anything else is spent in the next one ("pay yourself first").
export const PLANNED_SAVINGS = 990;

// Budget categories. `group` is the 50/30/20 bucket: needs, wants or savings
// (savings is not a category here — it is PLANNED_SAVINGS). `budget` is the
// month's plan; what was actually spent is summed from TRANSACTIONS.
export const CATEGORIES = [
  { id: 'housing', name: 'Housing', group: 'needs', budget: 1560, note: 'Rent and renters insurance.' },
  { id: 'groceries', name: 'Groceries', group: 'needs', budget: 700, note: 'Weekly GreenMart shop plus the farmers market.' },
  { id: 'utilities', name: 'Utilities', group: 'needs', budget: 260, note: 'Electric, water, internet and both phones.' },
  { id: 'transport', name: 'Transport', group: 'needs', budget: 340, note: 'Fuel, transit cards and parking.' },
  { id: 'health', name: 'Health', group: 'needs', budget: 170, note: 'Pharmacy and copays; anything big comes from the emergency fund.' },
  { id: 'kids', name: 'Kids & school', group: 'needs', budget: 210, note: 'Lunch account, school costs and June\u2019s shoes and clothes.' },
  { id: 'home', name: 'Home & other', group: 'needs', budget: 200, note: 'Cleaning, laundry and small repairs.' },
  { id: 'dining', name: 'Dining out', group: 'wants', budget: 280, note: 'Takeaway and restaurants. The first line trimmed when a month runs hot.' },
  { id: 'fun', name: 'Fun & streaming', group: 'wants', budget: 190, note: 'Streaming bundle, cinema, games and books.' },
  { id: 'personal', name: 'Personal care', group: 'wants', budget: 160, note: 'Haircuts, toiletries and the gym.' },
];

// The month's spending, oldest first. The per-category totals these sum to
// are the "spent" figures on every page.
export const TRANSACTIONS = [
  { day: 1, text: 'Rent — Maple Street flat', category: 'housing', amount: 1480.0 },
  { day: 1, text: 'Renters insurance (monthly)', category: 'housing', amount: 80.0 },
  { day: 2, text: 'GreenMart weekly shop', category: 'groceries', amount: 148.2 },
  { day: 2, text: 'Streaming bundle', category: 'fun', amount: 27.99 },
  { day: 3, text: 'Fuel — Shell on 5th', category: 'transport', amount: 52.3 },
  { day: 4, text: 'Electric bill (October use)', category: 'utilities', amount: 77.41 },
  { day: 4, text: 'Cleaning supplies', category: 'home', amount: 28.75 },
  { day: 5, text: 'School lunch account top-up', category: 'kids', amount: 45.0 },
  { day: 6, text: 'Farmers market', category: 'groceries', amount: 46.8 },
  { day: 6, text: 'Pizza night — Tony\u2019s', category: 'dining', amount: 42.5 },
  { day: 7, text: 'Pharmacy — prescriptions', category: 'health', amount: 38.5 },
  { day: 8, text: 'Transit cards top-up', category: 'transport', amount: 60.0 },
  { day: 9, text: 'GreenMart weekly shop', category: 'groceries', amount: 132.45 },
  { day: 9, text: 'Haircut — Daniel', category: 'personal', amount: 32.0 },
  { day: 10, text: 'Cinema — family matinee', category: 'fun', amount: 36.0 },
  { day: 11, text: 'Water & sewer bill', category: 'utilities', amount: 48.6 },
  { day: 12, text: 'June\u2019s shoes', category: 'kids', amount: 64.99 },
  { day: 13, text: 'Bakery & dairy run', category: 'groceries', amount: 38.6 },
  { day: 13, text: 'Light bulbs & batteries', category: 'home', amount: 19.25 },
  { day: 14, text: 'Fuel — Shell on 5th', category: 'transport', amount: 48.75 },
  { day: 15, text: 'Internet — Fibre 300', category: 'utilities', amount: 59.99 },
  { day: 15, text: 'Anniversary dinner — Olive & Vine', category: 'dining', amount: 128.0 },
  { day: 16, text: 'GreenMart weekly shop', category: 'groceries', amount: 121.3 },
  { day: 16, text: 'Toiletries restock', category: 'personal', amount: 41.6 },
  { day: 17, text: 'Field trip fee — natural history museum', category: 'kids', amount: 28.0 },
  { day: 18, text: 'Mobile phones (2 lines)', category: 'utilities', amount: 45.0 },
  { day: 19, text: 'Parking — city garage', category: 'transport', amount: 18.0 },
  { day: 19, text: 'Board game — Azul', category: 'fun', amount: 34.01 },
  { day: 20, text: 'Pantry staples restock', category: 'groceries', amount: 64.25 },
  { day: 20, text: 'Coffee & pastries', category: 'dining', amount: 23.4 },
  { day: 21, text: 'Dental check-up copay', category: 'health', amount: 57.5 },
  { day: 21, text: 'Laundromat', category: 'home', amount: 36.0 },
  { day: 22, text: 'Car wash & fluids', category: 'transport', amount: 24.95 },
  { day: 23, text: 'GreenMart weekly shop', category: 'groceries', amount: 60.4 },
  { day: 24, text: 'School supplies & book fair', category: 'kids', amount: 106.01 },
  { day: 25, text: 'Fuel — Shell on 5th', category: 'transport', amount: 64.0 },
  { day: 25, text: 'Gym day passes', category: 'personal', amount: 14.4 },
  { day: 26, text: 'Small tools & wall hooks', category: 'home', amount: 70.0 },
  { day: 26, text: 'Lunch with Maya\u2019s parents', category: 'dining', amount: 107.1 },
  { day: 27, text: 'E-books & music', category: 'fun', amount: 24.0 },
];

// Recurring bills and their next due dates. `paid` is this cycle's state:
// the November ones are already settled (they are in the ledger above), the
// December ones are coming up and can be marked paid on the Bills page.
export const BILLS = [
  { name: 'Rent — Maple Street flat', category: 'housing', due: '2026-11-01', amount: 1480.0, autopay: true, paid: true },
  { name: 'Electric (October use)', category: 'utilities', due: '2026-11-04', amount: 77.41, autopay: false, paid: true },
  { name: 'Water & sewer', category: 'utilities', due: '2026-11-11', amount: 48.6, autopay: true, paid: true },
  { name: 'Internet — Fibre 300', category: 'utilities', due: '2026-11-15', amount: 59.99, autopay: true, paid: true },
  { name: 'Electric (November use, est.)', category: 'utilities', due: '2026-11-29', amount: 84.1, autopay: false, paid: false },
  { name: 'Internet — Fibre 300', category: 'utilities', due: '2026-11-30', amount: 59.99, autopay: true, paid: false },
  { name: 'Rent — Maple Street flat', category: 'housing', due: '2026-12-01', amount: 1480.0, autopay: true, paid: false },
  { name: 'Streaming bundle', category: 'fun', due: '2026-12-02', amount: 27.99, autopay: true, paid: false },
  { name: 'Mobile phones (2 lines)', category: 'utilities', due: '2026-12-04', amount: 45.0, autopay: true, paid: false },
  { name: 'Water & sewer', category: 'utilities', due: '2026-12-09', amount: 48.6, autopay: true, paid: false },
  { name: 'Car insurance', category: 'transport', due: '2026-12-12', amount: 132.4, autopay: true, paid: false },
  { name: 'Gym membership', category: 'personal', due: '2026-12-15', amount: 39.0, autopay: false, paid: false },
];

// Savings goals. `saved` is what is already in the pot; `monthly` is the
// standing contribution the household plans to add each month.
export const GOALS = [
  {
    id: 'emergency',
    name: 'Emergency fund',
    target: 9000,
    saved: 5640,
    monthly: 400,
    note: 'Six months of needs, held in a separate savings account. The car repair in March came out of this pot, not a credit card.',
  },
  {
    id: 'trip',
    name: 'Family trip to the coast',
    target: 2400,
    saved: 1150,
    monthly: 250,
    note: 'Four nights in April, train fares included. Booked only when the pot covers it in full.',
  },
  {
    id: 'education',
    name: 'June\u2019s education fund',
    target: 5000,
    saved: 1980,
    monthly: 210,
    note: 'A slow, boring pot that never gets raided: it is not this year\u2019s money.',
  },
];

// The household's one debt, shown in the Tools payoff calculator as its
// starting point: a store card from the sofa purchase in September.
export const STARTER_DEBT = { balance: 1850, apr: 24.99, payment: 120 };
