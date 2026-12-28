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

Reference: Chess.com reviews that other people published on GitHub, read for measurement only and not copied here (no licence to share them).
- Dash1971/open-brilly-finder: 1,005 games of titled players with Chess.com's label and score for every move. Its names "miss" and "blunder" are swapped.
- carlopognant-spec/ChessProfessor (16 games) and jonasyr/SecondBoard (1 game): players rated 390 to 830, every move labelled.
Found on the titled games, with Chess.com's own scores: the published cutoffs .02 .05 .10 reproduce 87% of excellent/good/inaccuracy/mistake labels with a curve
of .0075 per centipawn. One game at 465 gives about .0031. So the curve depends on the rating (bend). Miss: the opponent's last move lost .10 or more and this one
hands it back. Blunder: .20 or more, almost never from a position already below .30.
Chess.com's engine shows larger scores than Stockfish 18 lite (700 positions: +2.2 here is about +4.5 there). LINK goes half way, which fits the low-rated games best.
Tuned on 12 low-rated games (690 moves without book and forced). Tested once on 5 games held back (579 moves, 783 to 830), previous rules against these:
same label 53.0% to 55.4%, within one step 92.4% to 91.5%; Chess.com's 127 marks (brilliant, great, inaccuracy, mistake, miss, blunder) given alike 53 to 71.
Most of the rest is best against excellent, where the two engines prefer different moves. Freely fitting 25 numbers did worse on unseen games than rules set by hand.
On purpose stricter than Chess.com: a queen or rook given away, or mate in one allowed, is a blunder even in a lost position. Chess.com says mistake.
