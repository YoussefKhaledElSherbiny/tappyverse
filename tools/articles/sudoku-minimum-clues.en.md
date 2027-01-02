**Short answer:** **17**. Mathematicians proved that a standard 9×9 Sudoku needs at least 17 given numbers to have a single unique solution. A puzzle with 16 clues always has at least two valid answers — meaning you would eventually have to guess.

## Why 16 clues can never work

For decades, puzzle makers found tens of thousands of valid 17-clue Sudokus, but nobody could find a 16-clue one. In 2012, Gary McGuire, Bastian Tugemann, and Gilles Civario settled the question with an exhaustive computer search across every essentially distinct completed Sudoku grid (all **5,472,730,538** of them).

Not a single 16-clue grid had a unique solution. Every one allowed at least two ways to finish the board without breaking any Sudoku rule.

## How many clues do real Sudoku levels actually have?

Most playable puzzles have far more than 17 clues, because a 17-clue puzzle is rare and not always enjoyable to solve by hand. In [Tappyverse Sudoku](https://tappyverse.me/games/sudoku/), every freshly generated board is checked by a solver to guarantee one unique solution at these starting counts:

| Level on Tappyverse | Given clues (of 81) | Empty cells to solve | Typical techniques needed |
|---|---|---|---|
| Easy | 40 | 41 | Naked singles, basic box scanning |
| Medium | 32 | 49 | Hidden singles, pointing pairs |
| Hard | 27 | 54 | Pencil notes, naked/hidden pairs, box-line reduction |
| Expert | 23 | 58 | Pairs/triples, X-Wing and deeper eliminations |
| Mathematical minimum | 17 | 64 | Rare minimal grids (not always the hardest) |

## Fewer clues does not always mean harder

This surprises many players: **a 28-clue puzzle can be much harder than a 22-clue puzzle**.

Difficulty depends on **which logic steps** are required, not just how many squares start blank. A 20-clue grid can collapse quickly if every step reveals an obvious single digit. Meanwhile, a 26-clue puzzle can force you to use pencil notes and spot subtle pairs or X-Wings before a single cell opens up.

What clue count *does* predict is how long the puzzle takes to finish — 58 empty cells simply require more placements than 41.

## What about maximum clues?

At the other extreme, you can fill **77** cells out of 81 and still have an ambiguous puzzle if the four empty cells form a 2×2 rectangle of two swapped digits (such as 3 and 7) across two rows and two columns. That pattern — called a **deadly pattern** — is why placement matters as much as raw clue count.

## How to handle low-clue puzzles without guessing

1. **Scan digit by digit from 1 to 9 first.** Look for boxes where a number only fits in one spot before writing a single note.
2. **Switch on Notes as soon as easy singles stop.** On Hard (27 clues) and Expert (23 clues), keeping clean candidate notes is what reveals pairs and triples.
3. **Spot locked candidates.** If all candidates for a digit inside one 3×3 box sit in the same row, you can erase that digit from the rest of that row outside the box.
4. **Never guess.** Because every puzzle on this site is verified to have one logical solution, getting stuck just means one elimination is hiding in plain sight.

**[Play Sudoku](https://tappyverse.me/games/sudoku/)** or read the **[full Sudoku guide](https://tappyverse.me/games/sudoku/guide/)**.

*Reference: G. McGuire, B. Tugemann, G. Civario (2014), "There is no 16-Clue Sudoku: Solving the Sudoku Minimum Number of Clues Problem via Hitting Set Enumeration", Experimental Mathematics.*
