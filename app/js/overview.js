// overview.js — the dashboard: the month at a glance.
//
// Four headline cards (income, spent, savings, left to spend), the category
// chart, the bills that land in the next two weeks and the newest ledger
// entries. Everything is recomputed from the shared state each render, so
// an edit made on any other page is already true here.

import {
  billsDueWithin,
  categoryRows,
  fiftyThirtyTwenty,
  formatMoney,
  formatWhole,
  leftToSpend,
  savingsRate,
  sumAmounts,
  totalIncome,
  totalSpent,
} from './money.js';
import { categoryBarsSvg, sharesDonutSvg } from './charts.js';

function headlineCards(state) {
  const income = totalIncome(state.income);
  const spent = totalSpent(state.transactions);
  const left = leftToSpend(state);
  const daysLeft = state.household.monthDays - state.household.todayDay;
  const cards = [
    { label: 'Income in', value: formatMoney(income), note: 'Two salaries, paid on the 1st' },
    { label: 'Spent so far', value: formatMoney(spent), note: `${state.transactions.length} transactions, Nov 1–${state.household.todayDay}` },
    { label: 'Savings set aside', value: formatMoney(state.plannedSavings), note: `${savingsRate(state).toFixed(1)}% of income, moves on the 30th` },
    { label: 'Left to spend', value: formatMoney(left), note: `Inside the plan for the last ${daysLeft} days of November` },
  ];
  return cards
    .map(
      (card) =>
        `<article class="card stat"><p class="stat-label">${card.label}</p>` +
        `<p class="stat-value">${card.value}</p><p class="stat-note">${card.note}</p></article>`,
    )
    .join('');
}

function upcomingBills(state) {
  const due = billsDueWithin(state.bills, '2026-11-28', 14);
  if (due.length === 0) return '<p class="empty">Nothing due in the next two weeks.</p>';
  const items = due
    .map(
      (bill) =>
        `<li><span class="bill-name">${bill.name}</span>` +
        `<span class="bill-meta">${bill.due.slice(5).replace('-', '/')} · ${formatMoney(bill.amount)}</span></li>`,
    )
    .join('');
  return `<ul class="bill-list">${items}</ul><p class="panel-foot">Due in the next 14 days: <strong>${formatMoney(sumAmounts(due))}</strong> — the savings transfer still leaves first.</p>`;
}

function recentTransactions(state) {
  const recent = [...state.transactions].sort((a, b) => b.day - a.day).slice(0, 6);
  const names = new Map(state.categories.map((category) => [category.id, category.name]));
  const items = recent
    .map(
      (transaction) =>
        `<li><span class="tx-day">Nov ${transaction.day}</span>` +
        `<span class="tx-text">${transaction.text}</span>` +
        `<span class="tx-cat">${names.get(transaction.category)}</span>` +
        `<span class="tx-amount">${formatMoney(transaction.amount)}</span></li>`,
    )
    .join('');
  return `<ul class="tx-list">${items}</ul>`;
}

function watchList(state) {
  const over = categoryRows(state).filter((row) => row.over);
  if (over.length === 0) return '<p class="empty">No category is over its budget.</p>';
  return over
    .map(
      (row) =>
        `<p class="watch-item"><strong>${row.category.name}</strong> is ${formatWhole(-row.remaining)} over ` +
        `(${formatWhole(row.spent)} of ${formatWhole(row.category.budget)}). ${row.category.note}</p>`,
    )
    .join('');
}

// The plan at a glance, as a picture: the same 50/30/20 split the planner
// checks in detail, drawn here so the dashboard is not only bars — a donut
// for the shape of the plan, with the figures beside it.
function planSplitStrip(state) {
  const split = fiftyThirtyTwenty(state);
  const shares = [
    { label: 'Needs', percent: split.needsPercent, amount: split.needs },
    { label: 'Wants', percent: split.wantsPercent, amount: split.wants },
    { label: 'Savings & spare', percent: split.savingsPercent, amount: split.savings },
  ];
  const legend = shares
    .map(
      (share) =>
        `<li><strong>${share.label}</strong> ${share.percent.toFixed(1)}% · ${formatWhole(share.amount)}</li>`,
    )
    .join('');
  return (
    `<section class="panel split-strip"><h2>Where the plan goes</h2><div class="split-flex">` +
    sharesDonutSvg(shares) +
    `<div><ul class="split-legend">${legend}</ul>` +
    `<p class="panel-foot">Shares of the ${formatWhole(totalIncome(state.income))} coming in. Rent holds needs above the 50% guide; ` +
    `savings are protected first — the full check lives in the <a href="#/budget">planner</a>.</p></div></div></section>`
  );
}

export function renderOverview(state, element) {
  element.innerHTML =
    `<div class="stat-grid">${headlineCards(state)}</div>` +
    planSplitStrip(state) +
    `<section class="panel"><h2>Spending by category</h2>${categoryBarsSvg(categoryRows(state))}` +
    `<p class="panel-foot">Bars fill toward each category's budget for November. Red means the plan for that line is used up — this month that is Kids &amp; school and Dining out.</p></section>` +
    `<div class="two-col"><section class="panel"><h2>Coming up</h2>${upcomingBills(state)}</section>` +
    `<section class="panel"><h2>Needs watching</h2>${watchList(state)}</section></div>` +
    `<section class="panel"><h2>Latest spending</h2>${recentTransactions(state)}` +
    `<p class="panel-foot"><a href="#/ledger">See the full ledger of ${state.transactions.length} transactions</a></p></section>`;
}
