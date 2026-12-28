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

Search: depth 16, two lines, both moves in the same search. Two measures, the stricter decides (rate.js):
1. Expected points with Chess.com's published cutoffs (.02 .05 .10 .20). Stockfish 18 reports milder scores than the version Lichess's curve was made for
   (median over 486 positions: +3.0 against +4.8), so scores are translated first (MILD).
2. Pawns lost (ROOM), because expected points go blind once a game is won or lost.
Check on 1,080 moves (tools/maia/labels.js has the method), previous version against this one, praise given to moves Lichess marks:
?! 65% to 25%, ? 35% to 12%, ?? 2% to 1%. The price: 6.6% of moves Lichess leaves unmarked are now called an inaccuracy (1.5% before), nearly all in decided games.
The reference is Lichess's analysis, not Chess.com's, which is not public.
3. Material and mate decide on their own (gift and down in rate.js): a piece or more given away, or mate in three allowed, is a mistake or a blunder however the game
   stands. Lichess does not mark these in decided games, so agreement with Lichess is no test of them. tools/maia/audit.js rates games between the app's own
   beginner-level opponents and audit2.js compares the labels with plain capture counting. On 1,796 moves: no allowed or missed mate in one was praised;
   39 moves that let material go are not marked mistake or worse, read one by one: lost with any move, or in games already decided by about 5 points or more.
