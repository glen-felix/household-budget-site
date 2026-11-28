// bills.js — the recurring bills, what is settled and what is coming.
//
// One list in due-date order. November's bills start out marked paid (they
// are in the ledger); the December ones wait with a Mark paid button that
// settles them in the shared state and moves the summary strip: due in the
// next 14 days, due later, and paid this cycle. Autopay bills say so —
// knowing which bills take themselves is half of not being surprised.

import { formatMoney, sumAmounts } from './money.js';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function prettyDate(iso) {
  const date = new Date(iso + 'T00:00:00');
  return `${DAY_NAMES[date.getDay()]} ${date.getDate()} ${MONTH_NAMES[date.getMonth()]}`;
}

function billRow(state, bill, index) {
  const names = new Map(state.categories.map((category) => [category.id, category.name]));
  const dueSoon = !bill.paid && bill.due <= '2026-12-02';
  const status = bill.paid
    ? '<span class="pill ok">Paid</span>'
    : dueSoon
      ? '<span class="pill warn">Due soon</span>'
      : '<span class="pill neutral">Upcoming</span>';
  const action = bill.paid
    ? `<button type="button" class="btn small ghost" data-unpay="${index}">Undo</button>`
    : `<button type="button" class="btn small" data-pay="${index}">Mark paid</button>`;
  return (
    `<div class="bill-row"><div class="bill-main"><h3>${bill.name}</h3>` +
    `<p class="bill-sub">${names.get(bill.category)} · ${bill.autopay ? 'Autopay' : 'Manual payment'}</p></div>` +
    `<span class="bill-due">${prettyDate(bill.due)}</span>` +
    `<span class="bill-amount">${formatMoney(bill.amount)}</span>${status}${action}</div>`
  );
}

export function renderBills(state, element, onTogglePaid) {
  const paid = state.bills.filter((bill) => bill.paid);
  const unpaid = state.bills.filter((bill) => !bill.paid);
  const dueSoon = unpaid.filter((bill) => bill.due <= '2026-12-12');
  const sorted = [...state.bills].sort((a, b) => (a.due < b.due ? -1 : 1));
  element.innerHTML =
    `<div class="stat-grid three">` +
    `<article class="card stat"><p class="stat-label">Paid this cycle</p><p class="stat-value">${formatMoney(sumAmounts(paid))}</p><p class="stat-note">${paid.length} bills settled</p></article>` +
    `<article class="card stat"><p class="stat-label">Due by Dec 12</p><p class="stat-value">${formatMoney(sumAmounts(dueSoon))}</p><p class="stat-note">${dueSoon.length} bills, rent included</p></article>` +
    `<article class="card stat"><p class="stat-label">All upcoming</p><p class="stat-value">${formatMoney(sumAmounts(unpaid))}</p><p class="stat-note">${unpaid.length} bills between now and Dec 15</p></article></div>` +
    `<section class="panel"><h2>Recurring bills in due order</h2>` +
    sorted.map((bill) => billRow(state, bill, state.bills.indexOf(bill))).join('') +
    `<p class="panel-foot">Marking a bill paid settles it here only — it does not add a ledger entry, because December's bills belong to December's ledger. ` +
    `The electric estimate (Nov 29) is the one bill to check against the meter reading before it is paid.</p></section>`;
  element.querySelectorAll('[data-pay]').forEach((button) => {
    button.addEventListener('click', () => onTogglePaid(Number(button.dataset.pay), true));
  });
  element.querySelectorAll('[data-unpay]').forEach((button) => {
    button.addEventListener('click', () => onTogglePaid(Number(button.dataset.unpay), false));
  });
}
