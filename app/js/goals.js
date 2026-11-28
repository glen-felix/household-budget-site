// goals.js — the savings goals, and what a monthly contribution buys.
//
// Each goal shows its pot, its target and the date the standing
// contribution reaches it, counted from December 2026. The contribution
// box on each card is live: change the monthly amount and the months and
// the landing date recompute — that is the conversation the household
// actually has ("what does another $50 a month buy us?": on the emergency
// fund, two months).

import { formatWhole, monthAfter, monthsToGoal } from './money.js';
import { progressBarHtml } from './charts.js';

function goalCard(goal, monthly) {
  const percent = (goal.saved / goal.target) * 100;
  const months = monthsToGoal(goal, monthly);
  const landing = months === Infinity ? 'never at $0 a month' : monthAfter(2026, 12, months);
  const monthsText = months === Infinity ? '—' : `${months} month${months === 1 ? '' : 's'}`;
  return (
    `<article class="card goal"><h3>${goal.name}</h3>` +
    `<p class="goal-figures"><strong>${formatWhole(goal.saved)}</strong> of ${formatWhole(goal.target)} · ${percent.toFixed(0)}% there</p>` +
    progressBarHtml(percent, percent >= 60 ? 'good' : '') +
    `<p class="goal-note">${goal.note}</p>` +
    `<label class="goal-edit">Monthly contribution $<input type="number" min="0" step="10" value="${monthly}" data-goal-input="${goal.id}" aria-label="Monthly contribution to ${goal.name}"></label>` +
    `<p class="goal-landing">At that rate: <strong>${monthsText}</strong> to go — fully funded <strong>${landing}</strong>.</p></article>`
  );
}

export function renderGoals(state, element, ui, onContributionChange) {
  const totalSaved = state.goals.reduce((sum, goal) => sum + goal.saved, 0);
  const totalTarget = state.goals.reduce((sum, goal) => sum + goal.target, 0);
  element.innerHTML =
    `<section class="panel"><h2>Savings goals — ${formatWhole(totalSaved)} saved toward ${formatWhole(totalTarget)}</h2>` +
    `<p class="panel-intro">Three pots, three jobs. The emergency fund is insurance, the trip is permission to enjoy money on purpose, ` +
    `and June's fund is the long game. Contributions below are the plan; try raising one and watch its date come closer.</p>` +
    `<div class="goal-grid">${state.goals.map((goal) => goalCard(goal, ui.goalMonthly[goal.id] ?? goal.monthly)).join('')}</div></section>`;
  element.querySelectorAll('[data-goal-input]').forEach((input) => {
    input.addEventListener('change', () => {
      const value = Number(input.value);
      if (Number.isFinite(value) && value >= 0) onContributionChange(input.dataset.goalInput, value);
    });
  });
}
