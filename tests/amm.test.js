// Run with: node tests/amm.test.js
const assert = require('node:assert/strict');
const E = require('../js/amm.js');

const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps * Math.max(1, Math.abs(b)), `${a} != ${b}`);

// Whitepaper fee example: 6,000 LOX held and $7,500 traded → 3% × (1 − 20%) = 2.4%.
close(E.feeRate(7500, 6000), 0.024);
close(E.feeRate(0, 0), 0.05);
close(E.feeRate(60000, 60000), 0.005 * 0.65);

// A swap keeps points × LOX constant in both pools it touches.
{
  const st = E.freshState();
  const k = id => st.pools[id].pts * st.pools[id].lox;
  const kRed = k('red'), kYellow = k('yellow');
  const q = E.quote(st, 'red', 'yellow', 5);
  E.apply(st, 'red', 'yellow', 5, q);
  close(k('red'), kRed);
  close(k('yellow'), kYellow);
  assert.equal(st.wallet.red, 0);
  close(st.wallet.yellow, 6 + q.got);
  // 5 reds ($10) minus a 2.4% fee buys a bit under $9.76 of yellows ($5 each).
  assert.ok(q.got > 1.95 && q.got < 1.952, `got ${q.got}`);
}

// Big trades get worse prices (price impact grows with size).
{
  const st = E.freshState();
  const small = E.quote(st, 'red', 'yellow', 5), big = E.quote(st, 'red', 'yellow', 12500);
  assert.ok(big.impact > 0.3 && small.impact < 0.001);
}

// Invalid trades are refused.
{
  const st = E.freshState();
  assert.equal(E.quote(st, 'red', 'red', 5), null);
  assert.equal(E.quote(st, 'red', 'yellow', 0), null);
}

console.log('All engine tests passed.');
