// charts.js — the site's charts, drawn as inline SVG from the same computed
// figures the tables show. No chart library: a bar here is a <rect> whose
// width is a percentage of the category's budget, so the picture can never
// disagree with the numbers beside it.

import { formatWhole } from './money.js';

function escapeText(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

// Horizontal bars for the overview: one row per category, the filled part is
// what has been spent, the track is the budget. Over-budget rows turn red
// and grow a marker past the end of the track.
export function categoryBarsSvg(rows) {
  const rowHeight = 27;
  const labelWidth = 110;
  const barWidth = 262;
  const width = labelWidth + barWidth + 108;
  const height = rows.length * rowHeight + 8;
  const parts = [];
  rows.forEach((row, index) => {
    const y = index * rowHeight + 6;
    const spentWidth = Math.min(100, row.percentUsed) * (barWidth / 100);
    const fill = row.over ? '#b3402a' : '#1f5c45';
    parts.push(
      `<text x="0" y="${y + 14}" class="chart-label">${escapeText(row.category.name)}</text>`,
      `<rect x="${labelWidth}" y="${y + 3}" width="${barWidth}" height="12" rx="6" fill="#eadfc9"/>`,
      `<rect x="${labelWidth}" y="${y + 3}" width="${spentWidth.toFixed(1)}" height="12" rx="6" fill="${fill}"/>`,
      `<text x="${labelWidth + barWidth + 8}" y="${y + 14}" class="chart-value">${formatWhole(row.spent)} / ${formatWhole(row.category.budget)}</text>`,
    );
  });
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Spending by category against budget" class="chart">${parts.join('')}</svg>`;
}

// A donut of three shares (needs / wants / savings) for the 50/30/20 check,
// drawn as stroked circle segments with a hole in the middle for the month.
export function sharesDonutSvg(shares) {
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  const colors = ['#1f5c45', '#e8a33d', '#7a9e8e'];
  let offset = 0;
  const segments = shares.map((share, index) => {
    const fraction = Math.max(0, Math.min(100, share.percent)) / 100;
    const dash = fraction * circumference;
    const segment =
      `<circle cx="90" cy="90" r="${radius}" fill="none" stroke="${colors[index]}" stroke-width="26" ` +
      `stroke-dasharray="${dash.toFixed(1)} ${(circumference - dash).toFixed(1)}" ` +
      `stroke-dashoffset="${(-offset).toFixed(1)}" transform="rotate(-90 90 90)"/>`;
    offset += dash;
    return segment;
  });
  return (
    `<svg viewBox="0 0 180 180" role="img" aria-label="Needs, wants and savings shares" class="chart donut">` +
    segments.join('') +
    `<text x="90" y="86" text-anchor="middle" class="donut-center">of income</text>` +
    `<text x="90" y="106" text-anchor="middle" class="donut-center small">Nov 2026</text></svg>`
  );
}

// A slim progress bar used by goals and bills summaries: value of max,
// coloured by how full it is. Returns HTML, not SVG — a bar this simple is
// clearer as styled divs, and the views print the figures beside it anyway.
export function progressBarHtml(percent, tone) {
  const clamped = Math.max(0, Math.min(100, percent));
  const toneClass = tone ? ` ${tone}` : '';
  return `<div class="progress${toneClass}"><span style="width:${clamped.toFixed(1)}%"></span></div>`;
}
