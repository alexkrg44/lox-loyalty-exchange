// LOX demo wallet: holds the balances and pool state, runs swaps, keeps an undo history.
(function (root) {
  const E = root.LOXEngine;
  const fmt = (n, d = 4) => n.toLocaleString('en-US', {maximumFractionDigits: d});

  const Wallet = {
    state: E.freshState(),
    history: [],

    balance(id) { return this.state.wallet[id]; },
    usd(id, n = this.state.wallet[id]) { return E.usdOf(this.state, id, n); },
    total() { return E.ids.reduce((s, id) => s + this.usd(id), 0); },
    quote(from, to, amt) { return E.quote(this.state, from, to, amt); },

    // Check a trade the user typed. Returns an error message, or '' if it can go ahead.
    check(from, to, amt) {
      if (from === to) return 'Pick two different coins.';
      if (!(amt > 0)) return 'Enter how much to give.';
      if (amt > this.balance(from) + 1e-9) return `You only have ${fmt(this.balance(from))} ${E.token(from).name}.`;
      const q = this.quote(from, to, amt);
      if (to !== 'lox' && q.got >= this.state.pools[to].pts) return 'The pool cannot pay out that much.';
      return '';
    },

    swap(from, to, amt) {
      if (this.check(from, to, amt)) return null;
      const q = this.quote(from, to, amt);
      this.history.push(JSON.stringify(this.state));
      E.apply(this.state, from, to, amt, q);
      this.state.vol += this.usd(to, q.got);
      const msg = `Gave ${fmt(amt)} ${E.token(from).name}, got ${fmt(q.got)} ${E.token(to).name}.`;
      this.state.log.unshift(msg);
      return {q, msg};
    },

    // Demo only: top up a balance (used by the whale trade example).
    add(id, n) {
      this.state.wallet[id] += n;
      this.state.log.unshift(`Added ${fmt(n, 2)} ${E.token(id).name} for the whale trade.`);
    },

    undo() { if (this.history.length) this.state = JSON.parse(this.history.pop()); },
    reset() { this.state = E.freshState(); this.history = []; },
  };

  root.LOXWallet = Wallet;
})(this);
