# Chess companion

A chess trainer that runs in the browser and installs on a phone's Home Screen.

**Site:** https://kilianrouge.github.io/chess-companion/

- **Play** the computer (adapting or fixed strength, rated or unrated) or a friend on the same screen.
- **Move ratings** from Brilliant to Blunder, with separate switches for your moves, the opponent's moves and the evaluation bar.
- **Analyse** a game (PGN) or position (FEN or board editor), with plans explained in words and an optional AI coach.
- **Openings:** 41 explained starter lines and 3,865 named lines, with spaced repetition.
- **Games:** rating history, reviews and opening feedback.

## How moves are rated

Your move and the engine's first choice are scored from the same position, by the same source, at the same depth. Known positions use the Lichess cloud (Stockfish at high depth). Others use Stockfish 18 in the browser at depth 14, with no time limit. The loss in expected points is compared with the cutoffs Chess.com publishes. Its rating curve is not public, so the slope used here is an estimate.

## Saving and syncing

Progress is stored in `progress.json` on the `progress` branch. Reading needs nothing. Writing needs a fine-grained GitHub token limited to this repository with Contents set to Read and write, entered once per device in Settings. The token stays in that browser.

**The saved games and rating are public**, like the rest of this repository.

## AI coach

Optional, set up in the app. Keys stay in the browser. Never commit a key here. For Albert, see [relay](relay/README.md).

## Code

Plain HTML, CSS and JavaScript, no build step. To run it locally: `python3 -m http.server`.

| File | Role |
|---|---|
| `app.js` | Screens, games, training, sync |
| `engine.js` | Stockfish worker, Lichess cloud, computer strength |
| `rate.js` | Move ratings and their explanations |
| `strategy.js` | Plans and threats in words (fixed rules, no AI) |
| `openings.js` | Explained starter lines |
| `sync.js`, `coach.js` | GitHub storage, AI coach |

After changing a file listed as `BIG` in `sw.js`, increase `V` there so that devices fetch it again.

## Licences

The code is under GPLv3 (see `LICENSE`), as it includes [Stockfish.js](https://github.com/nmrugg/stockfish.js) (GPLv3). [chess.js](https://github.com/jhlywa/chess.js): BSD-2-Clause. Opening names from [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings): CC0. Pieces: Staunty and Tatiana by sadsnake1, CC BY-NC-SA 4.0 (non-commercial); Classic by Colin M.L. Burnett, GPLv2+. Not affiliated with Chess.com or Lichess.
