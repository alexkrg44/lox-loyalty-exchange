<p align="center"><img src="assets/logo.svg" width="420" alt="Loyalty Xchange logo"></p>

# LOX: Loyalty Points Exchange

**Swap the loyalty points you'll never use for the ones you will.**

LOX was a startup idea for a blockchain marketplace where loyalty points from different companies (hotels, banks, airlines, cafés) are turned into tokens and traded with each other through liquidity pools, instead of being left to expire.

> **Status: archived.** We followed the roadmap through the concept and planning stage (whitepaper, business plan, early partner talks), then decided to stop before building the platform. This repo keeps the project: the original documents and a working demo of the exchange.

---

## The problem

- About **half of all loyalty points are never redeemed**. People don't collect enough for a reward, stop using the brand, or can't spend points where they want.
- Points are locked inside each company's own network and can't move between programmes.
- Per the LOX business plan, U.S. consumers earn about **$48B** in points a year, and about **$16B** goes unused.

## The idea

1. **Tokenize**: users move points from a company's system into a LOX wallet, where they become tokens on the blockchain.
2. **Swap**: every brand has a liquidity pool paired with the **LOX** token. Points go into one pool and come out of another (A → LOX → B). Each pool keeps **points × LOX = K** constant, an automated market maker like Uniswap, so prices adjust to demand by themselves.
3. **Redeem**: users send the new points back to that company and spend them normally.

Companies register their points, set the rules and supply the pools. In return their points circulate and get redeemed more.

**Fees** (from the whitepaper): a base rate from 5% down to 0.5% depending on your last 30 days of trading, cut by up to 35% if you hold LOX. Final fee = base × (1 − discount). Example: $7,500 traded and 6,000 LOX held gives 3% × (1 − 20%) = **2.4%**.

**$LOX token**: fixed supply of 100,000,000 (ERC-20). 60% market liquidity (DEX pools and exchange listings), 15% presale with vesting, 15% team, partners and development (18-month vesting), 5% airdrops, 5% marketing.

---

## The demo

**Live demo: https://alexkrg44.github.io/lox-loyalty-exchange/**

A working browser simulation of the exchange. You can also open [`index.html`](index.html) in any browser: no install, no build step.

| Screen | What it does |
|---|---|
| **Home** | Landing page: the problem, how it works, the whitepaper's four example users (each with a *Try it* button), the token, fees and roadmap. |
| **Exchange** | Your wallet on the left (tap a coin to sell it), the swap in the middle, live market prices on the right. One-click example trades, a plain-English summary of each swap, and a bar showing what you keep vs. fee vs. price impact. |
| **Wallet** | Balances, activity log, undo / start over, and your current fee tier. |

A left icon bar switches screens (it moves to the bottom on phones). Brands, prices and balances are made up.

Try the **Whale trade** example: swapping $25,000 of hotel points into a pool worth $100,000 per side returns only about $16,400. That's price impact, and it shows how much money companies would need to put into the pools for the exchange to work.

## Code

```
index.html          the page: landing, exchange and wallet screens
css/style.css       dark theme, orange accent, slate-blue details, responsive layout
js/amm.js           exchange engine: constant-product pools, swap quotes, fee tiers
js/wallet.js        wallet: balances, swaps, checks, undo history
js/app.js           site logic: rendering, example trades, routing between screens
tests/amm.test.js   engine tests (run with Node)
assets/             logo: original image and the redrawn vector versions
docs/               original whitepaper and business plan (2024)
```

`js/amm.js` has no dependencies and works both in the browser and in Node. Plain HTML, CSS and JavaScript: no frameworks.

Run the tests:

```bash
node tests/amm.test.js
```

They check the whitepaper's fee example (2.4%), that every swap keeps points × LOX constant in both pools, that big trades get worse prices, and that invalid trades are refused.

## Roadmap (from the business plan)

| Stage | Plan | Where we got |
|---|---|---|
| Concept | Whitepaper, business plan, token model, partner talks | ✅ Done (2024) |
| 1. Core | Tokenize points, basic wallet, AMM for instant swaps | Browser demo only (this repo) |
| 2. Expansion | Order book, liquidity pools for everyone, KYC and security | Not started |
| 3. Rollout | Plug into company loyalty systems: banking, airlines, hotels first | Not started |
| 4. Advanced | LOX staking, cash withdrawal, companies issue points directly on LOX | Not started |

## Why we stopped

The hardest part wasn't the technology. Points that expire are profit for the companies that issue them, so they have little reason to connect their programmes to an exchange that raises redemption. Without them, users can't move points in or out. On top of that, a token sale brings heavy crypto regulation, and larger players already offer point transfers through direct partnerships.

## Documents

- [`docs/LOX Whitepaper.pdf`](docs/LOX%20Whitepaper.pdf): idea, protocol, wallet, exchange mechanism, token and fees.
- [`docs/LOX Business Plan.pdf`](docs/LOX%20Business%20Plan.pdf): market, competition, marketing, revenue model, projections, risks.

These are the original 2024 drafts, kept as they were. Some token and financial figures in them don't add up, and the roadmap dates have passed.

---

Built by **Alexandros Karageorgos**. Concept project, not an offer of any token or financial product.
