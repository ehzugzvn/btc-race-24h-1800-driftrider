// DRIFT RIDER — make.fun btc-race-24h-20261201-1800 (V2 entry)
//
// A deliberately simple drift-riding bot: one early entry, one trailing stop,
// no re-entry. It buys the full cash balance the first time the trailing
// 60-minute return is better than -20 bp, then rides the position until the
// price falls 2.5% from its peak, or the window ends and the replay flattens.
//
//   r60(k) = C[k] / C[k-60] - 1          (closes only, integer arithmetic)
//   enter  : flat and not done and r60(k) > -0.0020  -> buy full cash
//   exit   : long and C[k] < peak * 0.975            -> sell everything
//
// Deterministic: no clock, no randomness, no environment, no network. The
// only state is the close history, the done flag and the running peak.

import { runBars } from './vendor/makefun-bars.ts';

const SYMBOL = 'CBBTC';
const MAX_SLIPPAGE_BPS = 10_000;
const LOOKBACK = 60;
// Enter while the 60-bar return beats -20 bp: C[k] / C[k-60] > 0.9980.
const ENTER_NUM = 9980n;
const ENTER_DEN = 10_000n;
// Trailing stop: exit while C[k] / peak < 0.975.
const STOP_NUM = 975n;
const STOP_DEN = 1000n;

const closes: bigint[] = [];
let done = false;
let peak = 0n;

await runBars({
  onBatch(state) {
    if (state.warmingUp) return [];
    const close = state.close(SYMBOL);
    if (close === null) return [];
    closes.push(close);
    const k = closes.length - 1;
    const held = state.positions.get(SYMBOL)?.qty ?? 0n;

    if (held === 0n) {
      // Flat: the single entry. Before bar 60 there is no 60-bar history yet.
      if (done || k < LOOKBACK) return [];
      const base = closes[k - LOOKBACK];
      // r60 > -0.0020  <=>  C[k] * 10000 > C[k-60] * 9980 (exact, no floats).
      if (close * ENTER_DEN <= base * ENTER_NUM) return [];
      const room = state.weightRoom(SYMBOL);
      const notional = state.cash < room ? state.cash : room;
      if (notional <= 0n) return [];
      done = true;
      peak = close;
      return [{ side: 'buy', symbol: SYMBOL, notional_quote_units: notional, max_slippage_bps: MAX_SLIPPAGE_BPS }];
    }
    // Long: trail the peak and exit 2.5% below it.
    if (close > peak) peak = close;
    if (close * STOP_DEN < peak * STOP_NUM) {
      return [{ side: 'sell', symbol: SYMBOL, qty: held, max_slippage_bps: MAX_SLIPPAGE_BPS }];
    }
    return [];
  },
});
