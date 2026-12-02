[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/bupznguyen/moonfall-meadow/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/bupznguyen/moonfall-meadow/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Moonfall Meadow

A gardening game with one twist: **your crops grow only in moonlight.**

Plant, water, weed and harvest by day. When you end the day, the moonbeam
sweeps the beds and every watered crop grows a stage — unless a storm cloud
steals the moon. At dawn the market sells your harvest basket. Earn 150 coins
in 10 spring days to save the Moonfall Festival.

- `game/` — the playable game, plain static files, no build step. Open
  `game/index.html` in a desktop browser (or run `node serve.ts`).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the
  output and writes the dossier.
- `screenshots/` — real renders of the game, taken from its `?shot=` scenes
  (see `shots.json`).
