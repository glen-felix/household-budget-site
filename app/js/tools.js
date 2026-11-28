// tools.js — two calculators and the guides.
//
// Emergency fund: how many months of needs the household wants in reserve,
// priced from its own needs budget (not a guess typed into a box).
// Debt payoff: a month-by-month amortisation of the store card, interest
// and all, so the cost of paying slowly is a number, not a feeling.
// The guides below them are the household's own short texts — the rules
// the plan on the other pages actually follows.

import { formatMoney, formatWhole, groupTotal } from './money.js';
import { STARTER_DEBT } from './data.js';

function payoffSchedule(balance, aprPercent, payment) {
  const monthlyRate = aprPercent / 100 / 12;
  let months = 0;
  let totalInterest = 0;
  let remaining = balance;
  while (remaining > 0 && months < 600) {
    const interest = remaining * monthlyRate;
    totalInterest += interest;
    remaining = remaining + interest - payment;
    months += 1;
    if (payment <= interest && months === 1) return { months: Infinity, totalInterest: Infinity };
  }
  return { months, totalInterest };
}

function emergencyPanel(state, ui) {
  const needs = groupTotal(state.categories, 'needs', 'budget');
  const target = needs * ui.fundMonths;
  const saved = state.goals.find((goal) => goal.id === 'emergency').saved;
  const gap = Math.max(0, target - saved);
  return (
    `<section class="panel"><h2>Emergency fund calculator</h2>` +
    `<p class="panel-intro">A reserve is priced in months of needs, and this household's needs are ${formatMoney(needs)} a month (the needs lines of its own plan).</p>` +
    `<div class="calc-row"><label>Months of cover <select id="fund-months" aria-label="Months of cover">` +
    [3, 6, 9, 12].map((m) => `<option value="${m}"${ui.fundMonths === m ? ' selected' : ''}>${m} months</option>`).join('') +
    `</select></label>` +
    `<p class="calc-result">Target <strong>${formatMoney(target)}</strong> · Saved <strong>${formatMoney(saved)}</strong> · Still to go <strong>${formatMoney(gap)}</strong></p></div>` +
    `<p class="panel-foot">Six months is this household's line because one income is part-time-flexible and the car is old. Three months is the usual starting line; build to one month first if you are starting from zero.</p></section>`
  );
}

function debtPanel(ui) {
  const { months, totalInterest } = payoffSchedule(ui.debt.balance, ui.debt.apr, ui.debt.payment);
  const verdict = months === Infinity
    ? 'That payment does not cover the monthly interest — the balance grows. Raise the payment above the interest line first.'
    : `Debt-free in <strong>${months} months</strong>, paying <strong>${formatMoney(totalInterest)}</strong> of interest on the way.`;
  return (
    `<section class="panel"><h2>Debt payoff calculator</h2>` +
    `<p class="panel-intro">Started with the household's own store card (the sofa, September). Change any figure to price a different debt or a faster payment.</p>` +
    `<form id="debt-form" class="calc-form">` +
    `<label>Balance $ <input type="number" name="balance" min="1" value="${ui.debt.balance}"></label>` +
    `<label>APR % <input type="number" name="apr" min="0" step="0.01" value="${ui.debt.apr}"></label>` +
    `<label>Monthly payment $ <input type="number" name="payment" min="1" value="${ui.debt.payment}"></label>` +
    `<button type="submit" class="btn">Recalculate</button></form>` +
    `<p class="calc-result">${verdict}</p>` +
    `<p class="panel-foot">Paying ${formatMoney(ui.debt.payment)} a month is the plan; every extra $25 a month comes straight off the interest, not the sofa.</p></section>`
  );
}

const GUIDES = [
  {
    title: 'The 50/30/20 rule, adjusted for real rents',
    body: 'The rule splits take-home pay into 50% needs, 30% wants and 20% savings. It was written for cheaper housing: when rent alone takes a third of income, needs land near 60% for almost everyone, and treating that as failure makes people abandon the plan. The adjustment used here: keep wants and savings honest (under 30%, at 20%), and work needs down slowly — a cheaper phone plan, a lease review every January — instead of pretending it can be halved by Friday.',
  },
  {
    title: 'Sinking funds: how December stops being an emergency',
    body: 'Some costs are monthly only on average: car insurance twice a year, the December holidays, school shoes when feet grow. A sinking fund divides each by the months until it lands and saves that slice monthly — $132.40 of car insurance becomes $22 a month of nothing-happened. The Bills page shows the December cluster months ahead for this reason: no bill on it is a surprise, only a date.',
  },
  {
    title: 'The 15-minute weekly money check-in',
    body: 'Every Sunday, Maya and Daniel spend fifteen minutes on three questions. One: what did we spend that the plan did not expect (this month: the book fair)? Two: what is due before next Sunday (the Bills page answers it)? Three: is any category past 90% with a week still to run — and if so, which line lends it the difference, decided now, not at the card machine? The check-in is the whole system; these pages just hold its notes.',
  },
];

function guidesPanel() {
  const articles = GUIDES.map(
    (guide) => `<article class="guide"><h3>${guide.title}</h3><p>${guide.body}</p></article>`,
  ).join('');
  return `<section class="panel"><h2>Guides — the rules this plan follows</h2><div class="guide-grid">${articles}</div></section>`;
}

export function renderTools(state, element, ui, onToolsChange) {
  element.innerHTML = emergencyPanel(state, ui) + debtPanel(ui) + guidesPanel();
  element.querySelector('#fund-months').addEventListener('change', (event) => {
    onToolsChange({ fundMonths: Number(event.target.value) });
  });
  element.querySelector('#debt-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    onToolsChange({
      debt: {
        balance: Number(form.get('balance')) || STARTER_DEBT.balance,
        apr: Number(form.get('apr')) || 0,
        payment: Number(form.get('payment')) || STARTER_DEBT.payment,
      },
    });
  });
}
