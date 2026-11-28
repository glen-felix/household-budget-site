// ledger.js — every transaction of the month, and the form that adds one.
//
// The table is the dataset itself, newest first, with a category filter.
// Adding a transaction through the form appends it to the shared state, so
// the category totals here, the planner's spent figures and the overview
// all move in the same render. Nothing is stored anywhere else: reload the
// page and the month is back to the seeded dataset, which the page says.

import { formatMoney, spentInCategory, totalSpent } from './money.js';

function categoryOptions(state, selectedId) {
  return state.categories
    .map(
      (category) =>
        `<option value="${category.id}"${category.id === selectedId ? ' selected' : ''}>${category.name}</option>`,
    )
    .join('');
}

function transactionRows(state, filterId) {
  const names = new Map(state.categories.map((category) => [category.id, category.name]));
  return [...state.transactions]
    .filter((transaction) => filterId === 'all' || transaction.category === filterId)
    .sort((a, b) => b.day - a.day)
    .map(
      (transaction) =>
        `<tr><td>Nov ${transaction.day}</td><td>${transaction.text}</td>` +
        `<td>${names.get(transaction.category)}</td><td class="num">${formatMoney(transaction.amount)}</td></tr>`,
    )
    .join('');
}

export function renderLedger(state, element, ui, onAddTransaction) {
  const filtered = ui.ledgerFilter === 'all'
    ? state.transactions
    : state.transactions.filter((transaction) => transaction.category === ui.ledgerFilter);
  element.innerHTML =
    `<section class="panel"><h2>November ledger — ${state.transactions.length} transactions, ${formatMoney(totalSpent(state.transactions))} spent</h2>` +
    `<div class="ledger-tools"><label>Show <select id="ledger-filter" aria-label="Filter by category">` +
    `<option value="all"${ui.ledgerFilter === 'all' ? ' selected' : ''}>All categories</option>${categoryOptions(state, ui.ledgerFilter)}</select></label>` +
    `<span class="ledger-count">${filtered.length} shown · ${formatMoney(filtered.reduce((sum, t) => sum + t.amount, 0))}</span></div>` +
    `<div class="table-wrap"><table class="ledger-table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>` +
    `<tbody>${transactionRows(state, ui.ledgerFilter)}</tbody></table></div></section>` +
    `<section class="panel"><h2>Add a transaction</h2>` +
    `<form id="add-transaction" class="tx-form">` +
    `<label>Day <input type="number" name="day" min="1" max="30" value="28" required></label>` +
    `<label class="grow">What <input type="text" name="text" placeholder="e.g. GreenMart weekly shop" required></label>` +
    `<label>Category <select name="category">${categoryOptions(state, 'groceries')}</select></label>` +
    `<label>Amount $ <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>` +
    `<button type="submit" class="btn">Add to ledger</button></form>` +
    `<p class="panel-foot">Try it: add a $25 dining spend and watch the planner's Dining out bar and the overview's totals move. ` +
    `Entries live in this page's memory only — a reload restores the seeded month, and each category's spent figure above is its ledger sum (Groceries so far: ${formatMoney(spentInCategory(state.transactions, 'groceries'))}).</p></section>`;
  element.querySelector('#ledger-filter').addEventListener('change', (event) => {
    ui.ledgerFilter = event.target.value;
    onAddTransaction(null);
  });
  element.querySelector('#add-transaction').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    const transaction = {
      day: Number(form.get('day')),
      text: String(form.get('text')).trim(),
      category: String(form.get('category')),
      amount: Number(form.get('amount')),
    };
    if (transaction.text && transaction.amount > 0 && transaction.day >= 1 && transaction.day <= 30) {
      onAddTransaction(transaction);
    }
  });
}
