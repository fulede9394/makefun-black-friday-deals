// DealSleuth boot: hash routing and the filter controls.
// Routes: #/ is the deal list (its query params carry the filters, so a
// search or filter state is a shareable link); #/deal/<id> is one deal.
// No network is used: everything rendered comes from deals.js.

import { DEALS } from "./deals.js";
import { dealDetail, renderList } from "./render.js";

const root = document.getElementById("app");

function readState() {
  const hash = location.hash || "#/";
  const [, query = ""] = hash.split("?");
  const params = new URLSearchParams(query);
  return {
    q: params.get("q") || "",
    cat: params.get("cat") || "All",
    store: params.get("store") || "All",
    min: Number(params.get("min") || 0),
    sort: params.get("sort") || "best",
  };
}

function writeState(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.cat !== "All") params.set("cat", state.cat);
  if (state.store !== "All") params.set("store", state.store);
  if (state.min > 0) params.set("min", String(state.min));
  if (state.sort !== "best") params.set("sort", state.sort);
  const suffix = params.toString();
  location.hash = "#/" + (suffix ? "?" + suffix : "");
}

function route() {
  const hash = location.hash || "#/";
  const dealMatch = hash.match(/^#\/deal\/([\w-]+)/);
  if (dealMatch) {
    const deal = DEALS.find((d) => d.id === dealMatch[1]);
    root.innerHTML = deal ? dealDetail(deal) : `<p class="empty">That deal is not on this board. <a href="#/">Back to all deals</a>.</p>`;
    window.scrollTo(0, 0);
    return;
  }
  const state = readState();
  renderList(root, state);
  const q = document.getElementById("q");
  const cat = document.getElementById("cat");
  const store = document.getElementById("store");
  const min = document.getElementById("min");
  const sort = document.getElementById("sort");
  let debounce = 0;
  q.addEventListener("input", () => {
    window.clearTimeout(debounce);
    debounce = window.setTimeout(() => writeState({ ...readState(), q: q.value }), 250);
  });
  for (const [el, key] of [
    [cat, "cat"],
    [store, "store"],
    [min, "min"],
    [sort, "sort"],
  ]) {
    el.addEventListener("change", () => {
      const next = readState();
      next[key] = key === "min" ? Number(el.value) : el.value;
      writeState(next);
    });
  }
}

window.addEventListener("hashchange", route);
route();
