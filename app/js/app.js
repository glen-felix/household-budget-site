// app.js — the wiring: shared state, hash routing, one render for all.
//
// The seed dataset is cloned once into `state`; every edit a page makes
// (a budget, a transaction, a paid bill, a contribution) lands there, and
// renderAll() repaints every view from it. That is the whole trick of the
// site: there is one set of numbers, so the six pages cannot disagree.
// Routes are hashes — #/overview, #/budget, #/ledger, #/bills, #/goals,
// #/tools — so every page is reached by a link and the back button works.

import { BILLS, CATEGORIES, GOALS, HOUSEHOLD, INCOME, PLANNED_SAVINGS, TRANSACTIONS } from './data.js';
import { STARTER_DEBT } from './data.js';
import { renderOverview } from './overview.js';
import { renderBudget } from './budget.js';
import { renderLedger } from './ledger.js';
import { renderBills } from './bills.js';
import { renderGoals } from './goals.js';
import { renderTools } from './tools.js';

const state = {
  household: HOUSEHOLD,
  income: INCOME.map((item) => ({ ...item })),
  plannedSavings: PLANNED_SAVINGS,
  categories: CATEGORIES.map((category) => ({ ...category })),
  transactions: TRANSACTIONS.map((transaction) => ({ ...transaction })),
  bills: BILLS.map((bill) => ({ ...bill })),
  goals: GOALS.map((goal) => ({ ...goal })),
};

const ui = {
  ledgerFilter: 'all',
  goalMonthly: {},
  fundMonths: 6,
  debt: { ...STARTER_DEBT },
};

const ROUTES = ['overview', 'budget', 'ledger', 'bills', 'goals', 'tools'];

function routeFromHash() {
  const name = window.location.hash.replace('#/', '').split('?')[0];
  return ROUTES.includes(name) ? name : 'overview';
}

function renderAll() {
  const route = routeFromHash();
  document.querySelectorAll('[data-view]').forEach((section) => {
    section.hidden = section.dataset.view !== route;
  });
  document.querySelectorAll('.nav-link').forEach((link) => {
    link.classList.toggle('active', link.getAttribute('href') === `#/${route}`);
  });
  renderOverview(state, document.querySelector('[data-view="overview"]'));
  renderBudget(state, document.querySelector('[data-view="budget"]'), (categoryId, value) => {
    state.categories.find((category) => category.id === categoryId).budget = value;
    renderAll();
  });
  renderLedger(state, document.querySelector('[data-view="ledger"]'), ui, (transaction) => {
    if (transaction) state.transactions.push(transaction);
    renderAll();
  });
  renderBills(state, document.querySelector('[data-view="bills"]'), (index, paid) => {
    state.bills[index].paid = paid;
    renderAll();
  });
  renderGoals(state, document.querySelector('[data-view="goals"]'), ui, (goalId, value) => {
    ui.goalMonthly[goalId] = value;
    renderAll();
  });
  renderTools(state, document.querySelector('[data-view="tools"]'), ui, (patch) => {
    Object.assign(ui, patch);
    renderAll();
  });
  window.scrollTo({ top: 0 });
}

window.addEventListener('hashchange', renderAll);
renderAll();
