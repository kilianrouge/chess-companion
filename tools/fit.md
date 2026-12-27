# Checking move ratings

Reference: 36 rapid and blitz games between players rated 700 to 1200, taken from the open Lichess archive (CC0) with
Lichess's own computer verdicts (2,085 moves). Each move was scored by the app's engine at depth 14.

- Raw scores of the light Stockfish build are compressed: 3.2 where Lichess shows 5.9. `rescale` in `engine.js` corrects this.
- Before (compressed scores, softer curve for low ratings): 57% of Lichess blunders were shown as blunder or miss.
- After: 71%, and 3% of them are shown as good or best.
- Labels now look at the kind of error (miss, mistake, blunder), not only its size. 67% of Lichess blunders are shown as blunder or miss, 19% as mistake, 4% as good or best.

## Second check, against the full Stockfish

- Ten games (544 moves) rated again with the full-size Stockfish 18 at depth 17: same label for 85% of moves, within one step for 98%.
- The curve from score to expected points now depends on the player's rating (tools/curve.py), and losing a piece is always a mistake or a blunder.
- Online scores are compared only inside one search. Comparing two searches of different depths had inflated losses in the opening.

## Opponent strength

The opponent is Maia (CSSLab, University of Toronto) with a quick Stockfish look that rules out errors too large for the level (engine.js, PLAY).
Anchor: Maia 1100 alone, sampled as trained, counts as Lichess 1100. Neighbouring settings played 40 games each (tools/maia/match.js):
555, 745, 975, 1195, 1415, 1605, 1985, 2290, 2630. Expect 60 to 100 points of uncertainty, more at the top, where the scale rests on a chain of matches.
Level names use Chess.com-like numbers through lichess() in engine.js, an approximation.
Obvious errors (tools/maia/obv.js: a piece lost or a free gain ignored within two moves, or mate in two allowed) at 1100: 8.5% of moves with the old
opponent, 2.6% now. Errors of 1.5 pawns or more: 28% before, 13% now.
The old levels followed Stockfish's UCI_Elo, which is weak on this scale: old 1100 is about 775 now (HUMAN in app.js converts past results).

## Labels

One curve for everyone (.00368 per centipawn, Lichess's) and Chess.com's published cutoffs plus .01. Inaccuracies, misses and mistakes with a loss up to .16
get a second look at depth 17. On 2,081 moves from 36 Lichess games: moves Lichess considers sound but labelled bad fell from 8.4% to 0.8%; moves Lichess calls
blunders labelled mistake, miss or blunder rose from 88.6% to 91.9%. Lichess's own curve defines "sound" here, so this is agreement, not proof.
WintrChess (GPL-3) was compared for its thresholds; no code was taken from it.
