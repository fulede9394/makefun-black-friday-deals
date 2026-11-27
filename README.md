[![Black Friday deal finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/fulede9394/makefun-black-friday-deals/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/fulede9394/makefun-black-friday-deals/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# DealSleuth — Real Black Friday Deals, Checked Today

A static deal finder for Black Friday 2026: 33 deals at Amazon, Best Buy,
Walmart and Target, each with its product, store, store link, sale price,
usual price, discount, and the time and source where its price was read.
Every deal carries an honest signal — **NEW LOW**, **STRONG PRICE** or
**ROUTINE SALE** — with the evidence behind it. Search and filters by
category, store and discount work, and deals can be sorted by best deal,
biggest % off, biggest $ saved, or price. The layout works on a phone too.

Bounty: [black-friday-deal-finder-01](https://make.fun/bounty/black-friday-deal-finder-01)

## How the prices were checked

All prices were read on 27 Nov 2026 (Black Friday morning) from the
deals sources named on each deal — The Verge's Black Friday guide,
Digital Trends' Best Buy guide, Best Buy's own Black Friday announcement,
DealNews' Walmart roundup, and other named roundups. No price is guessed:
a deal is listed only when a source showed both its sale price and its
usual price. Prices move during Black Friday week — the site says so and
tells shoppers to confirm at the store before buying.

## Run it

Serve `app/` with any static server (for example `npx serve app` or
`python3 -m http.server -d app`) and open `index.html`. No build step,
no network: everything the site runs, styles or shows is a file under
`app/`.

## Hand-in

`main.ts` (Node 22) copies `app/` and `screenshots/` to `/output` and
writes `/output/dossier.json` with the vendored make.fun library
(`vendor/makefun-frontend.ts`, unchanged), then rebuilds the dossier and
refuses to finish unless the two agree byte for byte.

## License

MIT — see [LICENSE](LICENSE).
