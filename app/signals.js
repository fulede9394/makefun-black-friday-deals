// Deal math and the "is it really a deal" signal.
// Every number on the site comes from these helpers, so a discount
// shown can never disagree with the two prices it came from.

export const SIGNAL_LABELS = {
  "new-low": "NEW LOW",
  strong: "STRONG PRICE",
  routine: "ROUTINE SALE",
};

export const SIGNAL_BLURBS = {
  "new-low": "The lowest price we have seen on this item.",
  strong: "A genuinely big cut on a good product.",
  routine: "A real discount, but a modest one — check it before you buy.",
};

export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round(((deal.was - deal.price) / deal.was) * 100);
}

export function savedAmount(deal) {
  return Math.max(0, roundCents(deal.was - deal.price));
}

export function roundCents(n) {
  return Math.round(n * 100) / 100;
}

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\.00$/, "");
}

export function moneyExact(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function signalRank(deal) {
  return { "new-low": 0, strong: 1, routine: 2 }[deal.signal] ?? 2;
}

export function checkedLabel(iso) {
  const d = new Date(iso);
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  });
}

export function sortDeals(list, mode) {
  const copy = [...list];
  if (mode === "discount") return copy.sort((a, b) => discountPct(b) - discountPct(a) || savedAmount(b) - savedAmount(a));
  if (mode === "savings") return copy.sort((a, b) => savedAmount(b) - savedAmount(a));
  if (mode === "price-low") return copy.sort((a, b) => a.price - b.price);
  if (mode === "price-high") return copy.sort((a, b) => b.price - a.price);
  // Default: best signal first, then biggest discount.
  return copy.sort((a, b) => signalRank(a) - signalRank(b) || discountPct(b) - discountPct(a));
}

export function matchDeal(deal, query, category, store, minDiscount) {
  if (category !== "All" && deal.category !== category) return false;
  if (store !== "All" && deal.store !== store) return false;
  if (minDiscount > 0 && discountPct(deal) < minDiscount) return false;
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (deal.title + " " + deal.store + " " + deal.category).toLowerCase().includes(q);
}
