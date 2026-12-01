# DRIFT RIDER

[![make.fun competition](https://make.fun/badge/btc-race-24h-20261201-1800.svg)](https://make.fun/competitions/btc-race-24h-20261201-1800)
[![rank](https://make.fun/badge/btc-race-24h-20261201-1800/ehzugzvn/btc-race-24h-1800-driftrider/rank.svg)](https://make.fun/competitions/btc-race-24h-20261201-1800)
[![reward](https://make.fun/badge/btc-race-24h-20261201-1800/ehzugzvn/btc-race-24h-1800-driftrider/reward.svg)](https://make.fun/competitions/btc-race-24h-20261201-1800)

Entry for [make.fun — Race a BTC trading bot live for 24 hours](https://make.fun/competitions/btc-race-24h-20261201-1800)
(`btc-race-24h-20261201-1800`, V2 "DRIFT RIDER").

## Strategy

A deliberately simple drift rider: one early entry, one trailing stop, no
re-entry. The simplicity is the design — it is the high-ceiling,
high-variance challenger to the grid bots.

- `r60(k) = C[k] / C[k-60] - 1` over the 1-minute closes.
- **Enter:** while flat and not yet entered, as soon as `r60(k) > -0.0020`
  (the 60-minute return is better than -20 bp), buy with the full cash
  balance. At most one entry per window.
- **Exit:** while long, trail the peak; sell the entire position when
  `C[k] < peak * 0.975` (a 2.5% trailing stop).
- Otherwise the replay flattens whatever is held at the end of the window.

## Determinism

No clock, no randomness, no environment, no network. Every decision is a
pure function of the closes seen so far, computed in exact integer
arithmetic, so two runs over the same window produce byte-identical action
logs.

## Layout

- `main.ts` — the bot (TypeScript, Node 22, standard library only).
- `vendor/makefun-bars.ts` — byte-identical copy of the kit's
  `agent-fun/bars-replay/v1` SDK shim.
- `LICENSE` — MIT.

## Local grade

From the kit directory:

```sh
node cli/makefun.mjs grade-local --kit . --bot <path-to-this-repo> --driver process --json
```
