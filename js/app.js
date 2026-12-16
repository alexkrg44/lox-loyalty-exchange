// LOX demo site: landing page content, exchange screen, wallet screen and routing.
{
const E = window.LOXEngine, W = window.LOXWallet;
const $ = id => document.getElementById(id);
const fmt = (n, d = 2) => n.toLocaleString('en-US', {maximumFractionDigits: d});
const pct = x => fmt(x * 100, 2) + '%';
const tok = E.token;
const ic = id => `<span class="ic" style="background:${tok(id).c}">${tok(id).sh}</span>`;

// One-click example trades in the exchange.
const PRESETS = [
  {t: 'Hotel → Bank', from: 'red', to: 'yellow', amt: 5},
  {t: 'Bank → Airline', from: 'yellow', to: 'silver', amt: 6},
  {t: 'Café → LOX', from: 'green', to: 'lox', amt: 5},
  {t: 'Whale trade', from: 'red', to: 'yellow', amt: 12500, whale: true},
];
// The whitepaper's four example users, with demo brands. p = preset they load.
const SCENARIOS = [
  {n: 'Alex', c: '#e0675a', t: 'Hotel points to bank points', d: 'Stayed at Harbor Hotel and earned 5 reds ($10). Swaps them for about 2 Coast Bank yellows.', p: 0},
  {n: 'John', c: '#a3b4cc', t: 'Saving for a flight', d: 'Holds 6 Coast Bank yellows ($30). Swaps them toward SkyAir silvers for an air ticket.', p: 1},
  {n: 'Bob', c: '#6fbf8a', t: 'Cashing out small change', d: "Has 5 Bean Café greens ($5) he won't use. Sells them for LOX, accepting a small discount.", p: 2},
  {n: 'Lucy', c: '#f0b545', t: 'Paying lower fees', d: 'Keeps over 1,000 LOX in her wallet, so every swap gets a fee discount. Your demo wallet holds 6,000.', p: 0},
];
// LOX token distribution from the whitepaper (percent of 100M supply).
const DIST = [
  ['Market: DEX pools and exchange listings', 60, '#ff6a1a'],
  ['Presale, with vesting', 15, '#a3b4cc'],
  ['Team, partners, development (18-month vesting)', 15, '#6f86a6'],
  ['Airdrops for early users', 5, '#ffb47a'],
  ['Marketing launch', 5, '#f6eee4'],
];

// ---------- Static content ----------
$('from').innerHTML = E.ids.map(id => `<option value="${id}">${tok(id).name}</option>`).join('');
$('to').innerHTML = $('from').innerHTML;
$('from').value = 'red'; $('to').value = 'yellow';
$('presets').innerHTML = PRESETS.map((p, i) => `<button type="button" class="chip" data-i="${i}" aria-pressed="false">${p.t}</button>`).join('');
$('scenarios').innerHTML = SCENARIOS.map((s, i) => `<div class="card scn${i === 3 ? ' cr' : ''}"><div class="who"><span class="av" style="background:${s.c}">${s.n[0]}</span><h3 style="margin:0">${s.n}</h3></div><b>${s.t}</b><p>${s.d}</p><button class="mini" type="button" data-try="${s.p}">Try it ↗</button></div>`).join('');
$('dist').innerHTML = DIST.map(([n, v, c]) => `<div class="dr"><span>${n}</span><b>${v}%</b><div class="b"><i style="width:${v / 60 * 100}%;background:${c}"></i></div></div>`).join('');

const tierRows = (T, on, label) => T.map(([m, v], i) => ({m, v, i})).filter(r => r.m !== 0)
  .map(r => `<div class="tier${r.v === on ? ' on' : ''}"><span>${label(r)}</span><span>${pct(r.v)}</span><div class="b"><i style="width:${r.v / Math.max(...T.map(x => x[1])) * 100}%"></i></div></div>`).join('');
const A = E.BASE_FEE, B = E.LOX_DISCOUNT;
const rangeA = r => r.i === 0 ? `Under $${fmt(r.m)}` : r.m === Infinity ? `Over $${fmt(A[r.i - 1][0])}` : `$${fmt(A[r.i - 1][0])} – $${fmt(r.m)}`;
const rangeB = r => r.m === Infinity ? `Over ${fmt(B[r.i - 1][0])} LOX` : r.i === 1 ? `Up to ${fmt(r.m)} LOX` : `${fmt(B[r.i - 1][0])} – ${fmt(r.m)} LOX`;

// ---------- Render everything from the wallet state ----------
function render() {
  const S = W.state, from = $('from').value, to = $('to').value, amt = +$('amt').value;
  const F = tok(from), T = tok(to), err = W.check(from, to, amt), q = W.quote(from, to, amt);
  $('err').textContent = err;
  $('go').disabled = !!err;
  $('got').value = q ? fmt(q.got, 4) : '';
  $('balFrom').textContent = `You have ${fmt(W.balance(from), 4)}`;
  $('balTo').textContent = `You have ${fmt(W.balance(to), 4)}`;
  $('route').textContent = from !== 'lox' && to !== 'lox' && from !== to ? 'Routed via LOX' : '';

  // Plain-English summary and the "where your money goes" bar.
  if (q) {
    const vin = W.usd(from, amt), vout = W.usd(to, q.got), vfee = W.usd(from, q.fee), vimp = Math.max(0, vin - vfee - vout);
    $('say').innerHTML = `You give <b>$${fmt(vin)}</b> of ${F.name} and get <b>$${fmt(vout)}</b> of ${T.name}. Fee <em>$${fmt(vfee)}</em> (${pct(q.rate)})` +
      (q.impact > .001 ? `, plus <em>$${fmt(vimp)}</em> lost to price impact from the trade's size.` : '. Price impact is tiny at this size.');
    const parts = [['You get', vout, T.c], ['Fee', vfee, '#ff9a52'], ['Price impact', vimp, '#6f86a6']];
    $('split').innerHTML = parts.map(([, v, c]) => `<i style="width:${v / vin * 100}%;background:${c}"></i>`).join('');
    $('key').innerHTML = parts.map(([n, v, c]) => `<span style="--c:${c}">${n} ${pct(v / vin)}</span>`).join('');
  } else { $('say').textContent = ''; $('split').innerHTML = ''; $('key').innerHTML = ''; }

  // Market prices and pool depth.
  $('market').innerHTML = E.TOKENS.map(t => {
    const p = W.usd(t.id, 1), ch = p / t.usd - 1, on = from === t.id || to === t.id;
    const cls = Math.abs(ch) < .0005 ? '' : ch > 0 ? 'up' : 'down';
    return `<div class="row${on ? ' on' : ''}">${ic(t.id)}<span>${t.name}</span><span class="px">$${fmt(p, 3)}</span>
      <div class="chg"><span>${fmt(S.pools[t.id].pts, 0)} in pool</span><span class="${cls}">${cls ? (ch > 0 ? '▲ ' : '▼ ') + pct(Math.abs(ch)) : 'no change'}</span></div>
      <div class="depth"><i style="width:${Math.min(100, S.pools[t.id].pts / (E.POOL_USD / t.usd) * 50)}%;background:${t.c}"></i></div></div>`;
  }).join('') + `<div class="row">${ic('lox')}<span>LOX</span><span class="px">$${E.LOX_USD.toFixed(2)}</span><div class="chg"><span>Fixed in this demo</span><span></span></div></div>`;

  // Wallet: side list in the exchange, big cards on the wallet screen, total in the hero.
  const tv = '$' + fmt(W.total());
  $('wTotal').textContent = tv; $('wTotal2').textContent = tv; $('heroTotal').textContent = tv;
  $('coins').innerHTML = E.ids.map(id => `<button type="button" class="coin${id === from ? ' sel' : ''}" data-coin="${id}">${ic(id)}<b>${tok(id).name}</b><span class="v">${fmt(W.balance(id), 2)}</span><small>${id === 'lox' ? 'Hub token' : '1 pt ≈ $' + fmt(W.usd(id, 1), 3)}</small><small class="v">$${fmt(W.usd(id))}</small></button>`).join('');
  $('wcards').innerHTML = E.ids.map(id => `<div class="wc">${ic(id)}<small>${tok(id).name}</small><b>${fmt(W.balance(id), 2)}</b><small>≈ $${fmt(W.usd(id))}</small></div>`).join('');

  // Fee tiers, highlighting the ones that apply now.
  const loxNow = S.wallet.lox - (from === 'lox' && amt > 0 ? amt : 0);
  $('ta').innerHTML = tierRows(A, E.baseFee(S.vol), rangeA);
  $('tb').innerHTML = tierRows(B, E.loxDiscount(loxNow), rangeB);
  $('ta2').innerHTML = tierRows(A, E.baseFee(S.vol), rangeA);
  $('feeNow').innerHTML = `Base ${pct(E.baseFee(S.vol))} × (1 − ${pct(E.loxDiscount(S.wallet.lox))} LOX discount) = <em>${pct(E.feeRate(S.vol, S.wallet.lox))}</em> per swap.`;
  if (document.activeElement !== $('vol')) $('vol').value = Math.round(S.vol);
  $('log').innerHTML = S.log.map(l => `<li>${l}</li>`).join('');
  $('nolog').hidden = S.log.length > 0;
  $('undo').disabled = !W.history.length;
  document.querySelectorAll('.chip').forEach(b => {
    const p = PRESETS[b.dataset.i];
    b.setAttribute('aria-pressed', String(p.from === from && p.to === to && p.amt === amt));
  });
}

// ---------- Events ----------
const touch = () => { $('done').textContent = ''; render(); };
function loadPreset(i) {
  const p = PRESETS[i];
  if (p.whale && W.balance(p.from) < p.amt) W.add(p.from, p.amt);
  $('from').value = p.from; $('to').value = p.to; $('amt').value = p.amt; touch();
}
$('swap').addEventListener('submit', e => {
  e.preventDefault();
  const from = $('from').value, res = W.swap(from, $('to').value, +$('amt').value);
  if (!res) return;
  $('amt').value = +Math.min(+$('amt').value, W.balance(from)).toFixed(4);
  render();
  $('done').textContent = 'Done. ' + res.msg;
});
$('presets').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) loadPreset(b.dataset.i); });
document.addEventListener('click', e => {
  const t = e.target.closest('[data-try]'); if (t) { loadPreset(t.dataset.try); location.hash = 'exchange'; }
});
$('coins').addEventListener('click', e => {
  const b = e.target.closest('[data-coin]'); if (!b) return;
  if (b.dataset.coin === $('to').value) $('to').value = $('from').value;
  $('from').value = b.dataset.coin;
  $('amt').value = +Math.min(+$('amt').value || 1, W.balance(b.dataset.coin)).toFixed(4);
  touch();
});
document.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { $('amt').value = +(W.balance($('from').value) * b.dataset.p).toFixed(4); touch(); }));
$('flip').addEventListener('click', () => { const f = $('from').value; $('from').value = $('to').value; $('to').value = f; touch(); });
['from', 'to', 'amt'].forEach(id => $(id).addEventListener('input', touch));
$('vol').addEventListener('input', () => { W.state.vol = Math.max(0, +$('vol').value || 0); render(); });
$('undo').addEventListener('click', () => { W.undo(); touch(); });
$('reset').addEventListener('click', () => { W.reset(); $('from').value = 'red'; $('to').value = 'yellow'; $('amt').value = 5; touch(); });

// ---------- Routing: #exchange and #wallet are app screens; #home and #home-<section> are the landing page ----------
function route() {
  const h = location.hash.slice(1) || 'home';
  const v = h.startsWith('home') ? 'home' : ['exchange', 'wallet'].includes(h) ? h : 'home';
  ['home', 'exchange', 'wallet'].forEach(n => $('v-' + n).hidden = n !== v);
  document.querySelectorAll('.nav a, .rail a').forEach(a => {
    if (a.getAttribute('href').slice(1) === h) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  const sec = h.startsWith('home-') && document.getElementById(h);
  sec ? sec.scrollIntoView() : scrollTo(0, 0);
}
addEventListener('hashchange', route);
render(); route();
}
