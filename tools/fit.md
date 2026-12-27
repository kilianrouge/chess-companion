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
