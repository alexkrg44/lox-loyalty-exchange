# LOX: loyalty points exchange (concept + demo)

A personal concept project: a marketplace where loyalty points from different brands (hotels, banks, airlines, cafés) can be swapped for each other instead of expiring.

**Status:** concept and demo only. No token sale, no live product, not an offer.

## The demo

Open [`index.html`](index.html) in any browser. No install needed. It has three screens, switched from the left icon bar:

- **Home**: landing page with the problem, how it works, four example users, the LOX token, fees and roadmap.
- **Exchange**: your wallet on the left, the swap in the middle, live market prices on the right.
- **Wallet**: balances, activity, undo and your current fee.

- Pick an example trade or choose your own points to give and get.
- A plain-English line tells you what you give, what you get, the fee and the price impact.
- Press **Swap now** and watch the market prices move.

Brands, prices and balances in the demo are made up.

## How it works

- Each brand's points sit in a pool paired with the **LOX** token.
- A swap goes points → LOX → other points, through two pools.
- Each pool keeps **points × LOX = K** constant (a constant-product market maker, like Uniswap). That rule sets the price: sell into a pool and its price drops, buy out of it and its price rises.
- **Fee** = base rate by your 30-day trading volume × (1 − discount for LOX held), as in the whitepaper. The fee is taken from what you give before it enters the pool.

## Documents

- [`docs/LOX Whitepaper.pdf`](docs/LOX%20Whitepaper.pdf): the idea, protocol, token and fee model (2024).
- [`docs/LOX Business Plan.pdf`](docs/LOX%20Business%20Plan.pdf): market, competition, revenue model and roadmap (2024).

## Known gaps

- The PDFs are the original 2024 drafts: some token and financial numbers don't add up, and the roadmap dates have passed.
- The demo is a browser simulation: no blockchain, no smart contract, LOX price fixed at $0.10.
- The biggest real-world blocker is not technical: brands earn money from points that expire, so they have little reason to connect their programmes to an exchange.
