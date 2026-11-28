// budget.js — the planner: one row per category, plan against reality.
//
// Each row carries the month's budget as an editable amount with steppers,
// what has been spent, a progress bar and what is left. Editing a budget
// re-renders the whole site (the overview's "left to spend" and the
// 50/30/20 check below both move), because a plan is one set of numbers,
// not ten separate ones. Below the rows, the 50/30/20 check reads the same
// plan and says plainly where this household stands against the rule.

import { categoryRows, fiftyThirtyTwenty, formatMoney, formatWhole, totalBudget, totalIncome } from './money.js';
import { progressBarHtml, sharesDonutSvg } from './charts.js';

function budgetRow(row) {
  const { category, spent, remaining, percentUsed, over } = row;
  const status = over
    ? `<span class="pill over">${formatWhole(-remaining)} over</span>`
    : `<span class="pill ok">${formatWhole(remaining)} left</span>`;
  return (
    `<div class="budget-row" data-category="${category.id}">` +
    `<div class="budget-head"><h3>${category.name}</h3><span class="group-tag">${category.group}</span>${status}</div>` +
    `<p class="budget-note">${category.note}</p>` +
    `<div class="budget-figures">` +
    `<label class="budget-edit">Budget <span class="money-input">$<input type="number" min="0" step="10" value="${category.budget}" data-budget-input="${category.id}" aria-label="Budget for ${category.name}"></span></label>` +
    `<span class="budget-spent">Spent <strong>${formatMoney(spent)}</strong></span>` +
    `<span class="budget-pct">${percentUsed.toFixed(0)}% used</span></div>` +
    progressBarHtml(percentUsed, over ? 'over' : '') +
    `</div>`
  );
}

function fiftyThirtyTwentyPanel(state) {
  const split = fiftyThirtyTwenty(state);
  const shares = [
    { label: 'Needs', percent: split.needsPercent, amount: split.needs, guide: 50 },
    { label: 'Wants', percent: split.wantsPercent, amount: split.wants, guide: 30 },
    { label: 'Savings & spare', percent: split.savingsPercent, amount: split.savings, guide: 20 },
  ];
  const legend = shares
    .map(
      (share) =>
        `<li><strong>${share.label}</strong>: ${share.percent.toFixed(1)}% (${formatWhole(share.amount)}) — guide ${share.guide}%</li>`,
    )
    .join('');
  return (
    `<section class="panel split-panel"><h2>The 50/30/20 check</h2><div class="split-flex">` +
    sharesDonutSvg(shares) +
    `<div><ul class="split-legend">${legend}</ul>` +
    `<p class="panel-foot">Rent on Maple Street keeps needs above the 50% guide — true for most city rents. ` +
    `The household treats the rule as a compass, not a verdict: savings are protected first (${formatWhole(state.plannedSavings)} leaves on the 30th), ` +
    `wants stay well under their line, and the needs share is the long project, reviewed every January when the lease comes up.</p></div></div></section>`
  );
}

export function renderBudget(state, element, onBudgetChange) {
  const rows = categoryRows(state);
  element.innerHTML =
    `<section class="panel"><h2>November plan — ${formatWhole(totalBudget(state.categories))} of ${formatWhole(totalIncome(state.income))} income</h2>` +
    `<p class="panel-intro">Change any budget and the whole site re-reads the plan: the overview, this check and the ledger's category totals all move together.</p>` +
    rows.map(budgetRow).join('') +
    `</section>` +
    fiftyThirtyTwentyPanel(state);
  element.querySelectorAll('[data-budget-input]').forEach((input) => {
    input.addEventListener('change', () => {
      const value = Number(input.value);
      if (Number.isFinite(value) && value >= 0) onBudgetChange(input.dataset.budgetInput, value);
    });
  });
}
