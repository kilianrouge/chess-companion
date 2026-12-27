# Chess companion

A chess trainer that runs in the browser and installs on a phone's Home Screen.

**Site:** https://kilianrouge.github.io/chess-companion/

- **Play** the computer (adapting or fixed strength, rated or unrated) or a friend on the same screen.
- **Move ratings** from Brilliant to Blunder, with separate switches for your moves, the opponent's moves and the evaluation bar.
- **Analyse** a game (PGN) or position (FEN or board editor), with explanations on request, questions, and an optional AI coach.
- **Online:** find an opponent with one tap, 10 minutes each, unrated. Players are paired by the server and stay anonymous: no name, link or code is shared.
- **Openings:** 94 explained lines in 9 courses, 40 drills on common mistakes, practice against real replies, a move explorer, and 3,865 named lines, with spaced repetition.
- **Games:** rating history, reviews and opening feedback.

## How moves are rated

Your move and the engine's first choice are scored from the same position, by the same source, at the same depth. Known positions use the Lichess cloud (Stockfish at high depth). Others use Stockfish 18 in the browser at depth 14, with no time limit. The loss in expected points is compared with the cutoffs Chess.com publishes. Its rating curve is not public, so the slope used here is an estimate.

## Accounts and saving

Everyone starts as a guest, with progress kept in their browser. Entering a name in Settings creates an account, or opens it if the name exists, and links the device to it. A linked device opens its account by itself.

There are no passwords: anyone who types a name can open that account. This needs the small server in [`server`](server/README.md), whose address goes in `config.js`. Without it, everyone stays a guest.

## Comments

Nothing is written during a game unless the player asks. After a game, or on request, `dossier.js` works out who attacks and defends what, pins, structure, tempting mistakes and Stockfish's lines told move by move. Fixed rules turn this into a short comment. If an AI coach is connected, it writes the comment from the same dossier, and any sentence naming an impossible move or a missing piece is rejected.

Keys stay in the browser or on the server. Never commit a key here.

## Code

Plain HTML, CSS and JavaScript, no build step. To run it locally: `python3 -m http.server`.

| File | Role |
|---|---|
| `app.js` | Screens, games, training, sync |
| `engine.js` | Stockfish worker, Lichess cloud, computer strength |
| `rate.js` | Move ratings and their explanations |
| `strategy.js` | Plans and threats in words (fixed rules, no AI) |
| `openings.js` | Explained lines |
| `explorer.json`, `traps.json` | Move percentages and common mistakes, built with `tools/tree.c`, `tools/explorer.js` and `tools/traps.js` from 2.5 million games of the [Lichess database](https://database.lichess.org), November 2026 (CC0) |
| `dossier.js`, `coach.js` | Facts for comments, AI coach |
| `sync.js`, `config.js` | Accounts, server address |
| `server/` | Accounts, saved progress, AI coach |

After changing a file listed as `BIG` in `sw.js`, increase `V` there so that devices fetch it again.

## Licences

The code is under GPLv3 (see `LICENSE`), as it includes [Stockfish.js](https://github.com/nmrugg/stockfish.js) (GPLv3). [chess.js](https://github.com/jhlywa/chess.js): BSD-2-Clause. Opening names from [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings): CC0. Pieces: Staunty and Tatiana by sadsnake1, CC BY-NC-SA 4.0 (non-commercial); Classic by Colin M.L. Burnett, GPLv2+. Not affiliated with Chess.com or Lichess.
