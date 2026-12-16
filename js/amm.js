// LOX exchange engine.
// Every brand's points sit in a constant-product pool (points × LOX = K) paired with the LOX token.
// A swap of points A for points B goes A → LOX → B through two pools.
// Fees follow the LOX whitepaper: base rate by 30-day volume × (1 − discount for LOX held).
(function (root) {
  const TOKENS = [
    {id: 'green',  name: 'Bean Café greens',   sh: 'BC', c: '#6fbf8a', usd: 1},
    {id: 'red',    name: 'Harbor Hotel reds',  sh: 'HH', c: '#e0675a', usd: 2},
    {id: 'yellow', name: 'Coast Bank yellows', sh: 'CB', c: '#f0b545', usd: 5},
    {id: 'silver', name: 'SkyAir silvers',     sh: 'SA', c: '#a3b4cc', usd: 20},
  ];
  const LOX = {id: 'lox', name: 'LOX', sh: 'L', c: '#ff6a1a', usd: 0.10};
  const LOX_USD = 0.10;      // shortcut: LOX price is fixed in the demo; a real launch would price it in its own pool
  const POOL_USD = 100000;   // starting value on each side of every pool

  // [upper bound, value] tiers from the whitepaper.
  const BASE_FEE = [[1000, .05], [5000, .04], [10000, .03], [20000, .02], [50000, .01], [Infinity, .005]];
  const LOX_DISCOUNT = [[0, 0], [1000, .10], [5000, .15], [10000, .20], [20000, .25], [50000, .30], [Infinity, .35]];

  const baseFee = vol => BASE_FEE.find(([max]) => vol <= max)[1];
  const loxDiscount = lox => LOX_DISCOUNT.find(([max]) => lox <= max)[1];
  const feeRate = (vol, lox) => baseFee(vol) * (1 - loxDiscount(lox));

  // Constant product: how much Y you get for dx of X while x·y stays the same.
  const out = (dx, x, y) => y * dx / (x + dx);

  const token = id => TOKENS.find(t => t.id === id) || LOX;
  const ids = TOKENS.map(t => t.id).concat('lox');
  const priceLox = (st, id) => id === 'lox' ? 1 : st.pools[id].lox / st.pools[id].pts;
  const usdOf = (st, id, n) => n * priceLox(st, id) * LOX_USD;

  function freshState() {
    return {
      pools: Object.fromEntries(TOKENS.map(t => [t.id, {pts: POOL_USD / t.usd, lox: POOL_USD / LOX_USD}])),
      wallet: {green: 5, red: 5, yellow: 6, silver: 0, lox: 6000},
      vol: 7500,
      log: [],
    };
  }

  // Price a swap without changing anything. Returns null when it can't happen.
  function quote(st, from, to, amt) {
    if (!(amt > 0) || from === to) return null;
    // LOX you are spending doesn't count toward your discount.
    const rate = feeRate(st.vol, st.wallet.lox - (from === 'lox' ? amt : 0));
    const fee = amt * rate, net = amt - fee;
    const lox = from === 'lox' ? net : out(net, st.pools[from].pts, st.pools[from].lox);
    const got = to === 'lox' ? lox : out(lox, st.pools[to].lox, st.pools[to].pts);
    const spot = priceLox(st, from) / priceLox(st, to);
    return {rate, fee, net, lox, got, impact: Math.max(0, 1 - got / (net * spot))};
  }

  // Apply a quoted swap to the wallet and pools. The fee stays with the platform, outside the pools.
  function apply(st, from, to, amt, q) {
    st.wallet[from] -= amt;
    st.wallet[to] += q.got;
    if (from !== 'lox') { st.pools[from].pts += q.net; st.pools[from].lox -= q.lox; }
    if (to !== 'lox') { st.pools[to].lox += q.lox; st.pools[to].pts -= q.got; }
  }

  const api = {TOKENS, LOX, LOX_USD, POOL_USD, BASE_FEE, LOX_DISCOUNT, baseFee, loxDiscount, feeRate,
    out, token, ids, priceLox, usdOf, freshState, quote, apply};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LOXEngine = api;
})(this);
