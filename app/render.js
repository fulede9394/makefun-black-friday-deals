// Rendering for DealSleuth: the deal grid, the deal detail page, and the
// filter/sort controls. All markup is built from the verified deals in
// deals.js — nothing is hard-coded here, so the page can never show a
// deal the data does not hold.

import { DEALS, CHECKED_AT } from "./deals.js";
import {
  SIGNAL_LABELS,
  SIGNAL_BLURBS,
  discountPct,
  savedAmount,
  money,
  moneyExact,
  checkedLabel,
  sortDeals,
  matchDeal,
} from "./signals.js";

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function dealCard(deal) {
  const pct = discountPct(deal);
  return `
  <article class="card" data-id="${esc(deal.id)}">
    <div class="card-top">
      <span class="store">${esc(deal.store)}</span>
      <span class="signal signal-${esc(deal.signal)}">${SIGNAL_LABELS[deal.signal]}</span>
    </div>
    <h3 class="card-title"><a href="#/deal/${esc(deal.id)}">${esc(deal.title)}</a></h3>
    <p class="card-cat">${esc(deal.category)}</p>
    <p class="card-prices">
      <span class="sale">${money(deal.price)}</span>
      <span class="was">${moneyExact(deal.was)}</span>
      <span class="pct">−${pct}%</span>
    </p>
    <p class="card-save">You save ${money(savedAmount(deal))}</p>
    <p class="card-evidence">${esc(deal.evidence)}</p>
    <p class="card-meta">Checked ${checkedLabel(deal.checked)} · ${esc(deal.source)}</p>
    <a class="card-link" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} ↗</a>
  </article>`;
}

function sameProduct(deal) {
  return DEALS.filter((d) => d.id !== deal.id && d.title === deal.title);
}

export function dealDetail(deal) {
  const pct = discountPct(deal);
  const others = sameProduct(deal);
  const othersHtml = others.length
    ? `<section class="compare"><h2>Same product, other stores</h2><ul>${others
        .map(
          (o) =>
            `<li><a href="#/deal/${esc(o.id)}">${esc(o.store)} — ${money(o.price)} (${moneyExact(o.was)}, −${discountPct(o)}%)</a></li>`,
        )
        .join("")}</ul></section>`
    : "";
  return `
  <article class="detail">
    <p class="crumb"><a href="#/">← All deals</a></p>
    <div class="detail-head">
      <span class="store">${esc(deal.store)}</span>
      <span class="signal signal-${esc(deal.signal)}">${SIGNAL_LABELS[deal.signal]}</span>
    </div>
    <h2>${esc(deal.title)}</h2>
    <p class="detail-cat">${esc(deal.category)}</p>
    <p class="detail-prices">
      <span class="sale">${money(deal.price)}</span>
      <span class="was">${moneyExact(deal.was)}</span>
      <span class="pct">−${pct}% · save ${money(savedAmount(deal))}</span>
    </p>
    <section class="verdict">
      <h2>Is it really a deal?</h2>
      <p><strong>${SIGNAL_LABELS[deal.signal]}</strong> — ${SIGNAL_BLURBS[deal.signal]}</p>
      <p>${esc(deal.evidence)}</p>
    </section>
    <section class="provenance">
      <h2>Where this price was read</h2>
      <p>Checked <strong>${checkedLabel(deal.checked)}</strong> at ${esc(deal.source)}.</p>
      <p>Prices move during Black Friday week — confirm the price on the store page before you buy.</p>
    </section>
    <a class="buy" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} ↗</a>
    ${othersHtml}
  </article>`;
}

export function optionList(values, current) {
  return values.map((v) => `<option value="${esc(v)}"${v === current ? " selected" : ""}>${esc(v)}</option>`).join("");
}

export function statsBar(list) {
  const totalSaved = list.reduce((sum, d) => sum + savedAmount(d), 0);
  const newLows = list.filter((d) => d.signal === "new-low").length;
  return `<p class="stats"><strong>${list.length} verified deals</strong> · ${newLows} new lows · ${money(totalSaved)} total savings if you bought them all · prices checked ${checkedLabel(CHECKED_AT)}</p>`;
}

export function renderList(root, state) {
  const cats = ["All", ...new Set(DEALS.map((d) => d.category))];
  const stores = ["All", ...new Set(DEALS.map((d) => d.store))];
  const filtered = DEALS.filter((d) => matchDeal(d, state.q, state.cat, state.store, state.min));
  const sorted = sortDeals(filtered, state.sort);
  root.innerHTML = `
  <section class="controls">
    <input id="q" type="search" placeholder="Search deals, stores, categories…" value="${esc(state.q)}" aria-label="Search deals">
    <label>Category <select id="cat">${optionList(cats, state.cat)}</select></label>
    <label>Store <select id="store">${optionList(stores, state.store)}</select></label>
    <label>Min discount <select id="min">
      ${[0, 20, 30, 40, 50].map((m) => `<option value="${m}"${m === state.min ? " selected" : ""}>${m === 0 ? "Any" : m + "%+"}</option>`).join("")}
    </select></label>
    <label>Sort <select id="sort">
      <option value="best"${state.sort === "best" ? " selected" : ""}>Best deal first</option>
      <option value="discount"${state.sort === "discount" ? " selected" : ""}>Biggest % off</option>
      <option value="savings"${state.sort === "savings" ? " selected" : ""}>Biggest $ saved</option>
      <option value="price-low"${state.sort === "price-low" ? " selected" : ""}>Lowest price</option>
      <option value="price-high"${state.sort === "price-high" ? " selected" : ""}>Highest price</option>
    </select></label>
  </section>
  ${statsBar(DEALS)}
  <p class="count">Showing ${sorted.length} of ${DEALS.length} deals</p>
  <div class="grid">${sorted.map(dealCard).join("") || `<p class="empty">No deals match those filters. Try clearing the search.</p>`}</div>`;
}
