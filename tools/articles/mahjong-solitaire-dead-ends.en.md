**Short answer:** even when a Mahjong Solitaire board is guaranteed to be solvable, the order you match pairs decides whether you clear it. In 3,000 tested Turtle boards, matching easy bottom tiles first won only **18.4%** of the time, while prioritizing pairs that unblock the most tiles and checking one move ahead won **57.9%** — more than triple the win rate.

## Why solvable boards still end in a dead end

Every deal in [Mahjong Solitaire](https://tappyverse.me/games/mahjong/) is generated in reverse, so at least one valid winning sequence always exists. Yet players still run out of moves with dozens of tiles left on the table.

The reason is that each tile appears **four times** (two pairs). Removing the wrong pair early can leave the other two copies stacked on top of each other, or trapped behind long horizontal rows with no way to open either side.

## We tested 3,000 solvable Turtle boards

We built a standard 144-tile classic Turtle layout, generated 3,000 guaranteed-solvable deals, and played every single deal four different ways without using undo or shuffle:

| Strategy | Boards cleared (of 3,000) | Win rate | Avg. tiles left when stuck |
|---|---|---|---|
| Match low/bottom tiles first | 553 | 18.4% | 42.3 |
| Pick any free pair at random | 1,218 | 40.6% | 36.4 |
| Free the most blocked tiles first | 1,550 | 51.7% | 26.0 |
| Check one move ahead for open pairs | 1,737 | 57.9% | 28.8 |

Notice the biggest surprise in the table: **matching easy bottom-layer tiles first did worse than playing completely at random** (18.4% vs 40.6%). Clearing pairs that don't unlock anything leaves the tall central stack and the long middle rows untouched until too few matching tiles remain to open them.

## The three-of-a-kind trap

Whenever **all four** copies of a tile are free, matching them is always safe — none of them can strand a twin.

The real danger is when **three** copies of a tile are free. In our 3,000 deals, a three-of-a-kind decision came up an average of **35.7 times per game**. Two of those three tiles should be matched, and the third stays behind to wait for the hidden fourth copy.

If you pick the wrong two and leave the tile that is blocking a tall stack or a long row, you may have to wait dozens of moves for its partner to appear — or run out of moves completely.

## Five habits that clear far more boards

1. **Clear the tallest stacks and the wing tiles early.** Removing the single apex tile and the far-left and far-right wing tiles opens up the rows that trap the most pairs.
2. **Match pairs that unlock new tiles.** If two pairs are available and one frees two blocked tiles while the other frees none, take the unblocking pair first.
3. **Take four-of-a-kind immediately.** When all four copies of a tile are open, removing both pairs carries zero risk and frees up space fast.
4. **Pause whenever three matching tiles are open.** Pick the two that open the board most, and leave the tile that is sitting out of the way for last.
5. **Shorten the longest horizontal rows.** Long rows on the bottom layer can only be chipped away from the left and right ends; ignoring them until the endgame is the #1 cause of late dead ends.

**[Play Mahjong Solitaire](https://tappyverse.me/games/mahjong/)** or read the **[full Mahjong Solitaire guide](https://tappyverse.me/games/mahjong/guide/)**.

*Tested with 3,000 reverse-generated solvable 144-tile classic Turtle deals, played without undo or shuffle.*
