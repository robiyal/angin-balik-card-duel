# ANGIN BALIK — Kite Duel of the Monsoon Court

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/robiyal/angin-balik-card-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/robiyal/angin-balik-card-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A card duel on a storm sky: every card you play spins the giant wind
compass, so the trump suit turns in plain sight each turn. The rival kite
master reads the suit you play most and locks it. String tension is life
and resource in one meter — strong cards pull it toward the snap point.

- **36 named kite cards** (4 suits API / LAUT / BADAI / BUMI x values 1–9),
  each with its own ability, cost and compass spin.
- **Forecast before you play**: exact damage, trump and counter bonuses,
  GUST streak, rival lock penalty, rival reply, tension after, trump after
  and the lane score — computed by the same engine that resolves the card.
- **4-rival campaign** (Pak Jalu, Nyai Laras, Kapten Ribut, Ratu Monsun),
  each with a readable tell, plus a codex/atlas of the full catalog and
  the counter wheel API → BADAI → BUMI → LAUT → API.
- **12 boons** drafted between duels, every one forecast in numbers.
- **Win and loss screens** after every duel: grade, score components
  that sum to the total, the turning point in numbers, and on defeat
  the cause in engine numbers — defeat proves the system too.
- 8 wind patterns, 6 tracked combos, 3 difficulties, synthesized sound,
  bundled OFL fonts (Noto Serif Display + Noto Sans), zero network requests.

## Play

No build step: open `game/index.html` in a desktop browser, or serve it:

```sh
node serve.ts
# then open http://localhost:8080
```

Click a card to forecast it, click again (or press Enter) to play.
Keys `1`–`5` select a card, `C` opens the codex, `1`–`3` pick a boon.
Add `?seed=12345` to replay a specific run.

## Layout

- `game/` — the whole game as static files (`index.html` + `src/` system
  modules: catalog data, wind compass, string tension, rival memory,
  gust combo, consequence preview, kite duel engine, Monsoon Court
  campaign, storm renderer). All art is drawn in code; all sound is
  WebAudio oscillators. Zero external requests.
- `screenshots/` — four 1280×720 renders of the game itself: the title
  screen, the duel table with forecast, the win screen, the loss screen.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  the output directory and writes `dossier.json` via `vendor/makefun-game.ts`.
- `serve.ts` — tiny static server for local play-testing.

## License

MIT — see `LICENSE`. Bundled fonts are under the SIL Open Font License 1.1;
see `game/fonts/OFL.txt`.
