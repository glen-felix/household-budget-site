// money.js — every figure the site shows, computed from the dataset.
//
// Pages never hard-code a total: they ask here. Spent per category is summed
// from the transactions, budgets come from the categories, and the 50/30/20
// split is derived from the same numbers, so a figure edited in one place
// (a budget in the planner, a new transaction in the ledger) moves every
// page at once and the pages cannot drift apart.

const formatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

// $1,234.56 — the one way money is written anywhere on the site.
export function formatMoney(value) {
  return formatter.format(value);
}

// $1,235 — whole dollars, for tight spaces like chart labels and cards.
export function formatWhole(value) {
  return '$' + Math.round(value).toLocaleString('en-US');
}

export function totalIncome(income) {
  return income.reduce((sum, item) => sum + item.amount, 0);
}

export function totalBudget(categories) {
  return categories.reduce((sum, category) => sum + category.budget, 0);
}

export function spentInCategory(transactions, categoryId) {
  return transactions
    .filter((transaction) => transaction.category === categoryId)
    .reduce((sum, transaction) => sum + transaction.amount, 0);
}

export function totalSpent(transactions) {
  return transactions.reduce((sum, transaction) => sum + transaction.amount, 0);
}

// One row per category with the plan and the reality side by side:
// { category, spent, remaining, percentUsed, over }.
export function categoryRows(state) {
  return state.categories.map((category) => {
    const spent = spentInCategory(state.transactions, category.id);
    return {
      category,
      spent,
      remaining: category.budget - spent,
      percentUsed: category.budget > 0 ? (spent / category.budget) * 100 : 0,
      over: spent > category.budget,
    };
  });
}

export function groupTotal(categories, group, field) {
  return categories
    .filter((category) => category.group === group)
    .reduce((sum, category) => sum + category[field], 0);
}

// The 50/30/20 reading of the current plan: needs and wants are the budget
// shares of income, savings is the planned transfer plus whatever of the
// budget is unspent, each as a percentage of income.
export function fiftyThirtyTwenty(state) {
  const income = totalIncome(state.income);
  const needs = groupTotal(state.categories, 'needs', 'budget');
  const wants = groupTotal(state.categories, 'wants', 'budget');
  const savings = income - needs - wants;
  const percent = (part) => (income > 0 ? (part / income) * 100 : 0);
  return {
    needs,
    wants,
    savings,
    needsPercent: percent(needs),
    wantsPercent: percent(wants),
    savingsPercent: percent(savings),
  };
}

// Money still available to spend this month inside the plan: income minus
// what has been spent, minus the savings transfer that leaves on the 30th.
export function leftToSpend(state) {
  return totalIncome(state.income) - totalSpent(state.transactions) - state.plannedSavings;
}

export function savingsRate(state) {
  const income = totalIncome(state.income);
  return income > 0 ? (state.plannedSavings / income) * 100 : 0;
}

export function billsDueWithin(bills, fromIso, days) {
  const from = new Date(fromIso + 'T00:00:00');
  const until = new Date(from.getTime() + days * 86400000);
  return bills.filter((bill) => {
    if (bill.paid) return false;
    const due = new Date(bill.due + 'T00:00:00');
    return due >= from && due <= until;
  });
}

export function sumAmounts(items) {
  return items.reduce((sum, item) => sum + item.amount, 0);
}

// Months until a goal is funded at a monthly contribution, and the calendar
// month that lands in, counting from December 2026 (the next full month).
export function monthsToGoal(goal, monthly) {
  const remaining = goal.target - goal.saved;
  if (remaining <= 0) return 0;
  if (monthly <= 0) return Infinity;
  return Math.ceil(remaining / monthly);
}

export function monthAfter(startYear, startMonth, monthsAhead) {
  const date = new Date(Date.UTC(startYear, startMonth - 1 + monthsAhead, 1));
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}
