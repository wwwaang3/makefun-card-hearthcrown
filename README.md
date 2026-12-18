# HEARTHCROWN

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/wwwaang3/makefun-card-hearthcrown/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/wwwaang3/makefun-card-hearthcrown/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**HEARTHCROWN** is an original, sunlit 3-lane guild tabletop card duel crafted with pure static HTML5 Canvas & ES modules (zero external assets or network requests).

## Rules & Tactics
- **Three Tabletop Clash Lanes**:
  - **Sunspire** (Left): `+2 ATK` surge for **Solar** & **Ember** cards.
  - **Grand Bridge** (Center): Awards `+15` Guild Crown bonus when won and relays cross-lane synergies.
  - **Hearthgate** (Right): `+2 WRD` sanctuary shield and `+1 HP` restore on **Briar** plays.
- **Shifting Solstice Dial**: Cycles each turn through *Solar Flare* (`Solar +2 PWR`), *Tide Surge* (`Tide +2 WRD`), *Briar Bloom* (`Briar +1 ENG`), and *Ember Forge* (`Ember PIERCE ALL`), forecasting next turn's shift.
- **36 Illustrated Cards & 4 Suits**: **Solar** (Amber Sunburst), **Tide** (Cerulean Wave), **Briar** (Emerald Three-Leaf), and **Ember** (Ruby Twin-Flame), each card carrying unique procedural miniature artwork, cost, ATK, WRD, PRY, and tactical traits (`SHATTER`, `PARRY`, `PIERCE`, `DRAW 1`).
- **Two-Layer Combos**:
  - **Suit Resonance**: `2+` cards of one suit in a turn empower plays (`+2/+4 ATK`).
  - **Cross-Lane Synergies**: `Briar + Solar` (**SUNBLOOM ×2**), `Tide + Ember` (**STEAMFLARE SHATTER**), `Ember + Briar` (**ASHROOT +2 ENG**), and `Solar + Tide` (**MIRROR PRISM REFLECT**).
- **12 Guild Charms & 5 Rivals**: Battle *Pip*, *Lady Maren*, *Captain Orin*, *Warden Rowan*, and *Archivist Alder* while equipping 3 active Guild Charms.

## Controls
- **Mouse**: Click or drag a hand card into any lane (best tactical lane highlights with a golden spline), click **End Turn** (`[E]`), click charms/dial for tooltips, click **Codex** (`[H]`).
- **Keyboard**: `1`–`6` select hand card · `A`/`S`/`D` or `Left`/`Right` select lane · `Enter`/`Space` play card / confirm · `E` End Turn · `H` Codex · `M` Mute · `R` Rematch.

## Run Locally
```bash
node serve.ts
# Open http://localhost:8080
```
