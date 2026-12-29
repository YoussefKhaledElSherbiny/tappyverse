**Short answer:** almost. Of the 32,000 classic numbered games, 31,999 can be won. The only impossible one is **game #11982**. If you're stuck on any other number, there is a way out.

## How we checked

FreeCell's numbered games became famous on Windows. Game #1 is always the same deal, and so is game #32000. FreeCell on this site uses the same numbers.

We wrote a program to solve them and ran it on every game from 1 to 32,000. Each solution was then replayed from the start by a separate check that allows only legal moves.

- **31,999 games:** solved
- **1 game:** #11982, where the program tried every useful line of play and none led to a win

This agrees with what players worked out long ago. In the 1990s, volunteers shared the games out over the internet and solved all of them except #11982.

## What about other deals?

Beyond the first 32,000, impossible games are still very rare. Later Windows versions went up to one million games, and only eight of those are impossible. For random deals, the usual estimate is that about 99.999% can be won.

That makes FreeCell very different from Klondike Solitaire, where roughly one deal in ten can't be won even with Draw 1. In FreeCell, losing is almost never down to luck.

## How much do the free cells matter?

We also wondered how many games could be won with fewer than four free cells. We tested games 1 to 1,000.

| Free cells | Can be won | Impossible | Not settled |
|---|---|---|---|
| 3 | 987 | 11 | 2 |
| 2 | 755 | 209 | 36 |
| 1 | 205 | 782 | 13 |
| 0 | 2 | 997 | 1 |

"Not settled" means our program ran out of its search limit before finding an answer.

With three cells, nearly every game can still be won. With two, it's about three in four. With one, only about one in five.

This is useful when you play. If you fill one cell with a card that will be stuck for a long time, you're really playing a three-cell game, and that's usually fine. Fill two and you've made things much harder. Fill three and most games are lost.

## How to win more often

1. **Look before you move.** Every card is face up. Find the four Aces and the Twos, and see what is covering them.
2. **Dig out the low cards first.** An Ace at the bottom of a long column is your main problem, so start there.
3. **Keep at least two cells empty** whenever you can.
4. **Try to empty a column.** An empty column is better than a free cell, because it can hold a whole run and doubles how many cards you can move at once.
5. **Go back further than you think.** If you're stuck, the mistake was probably many moves ago. Undo to a point where you still had empty cells and try another column.

## Can I play the impossible game?

Yes. Choose **Game #** and type **11982**. You won't win it, but it's fun to see how close you can get.

If you'd like one you can win, try **game #617**, a number players often look up. Our program solved it, so you can too.

**[Play FreeCell](https://tappyverse.me/games/freecell/)** or read the **[full FreeCell guide](https://tappyverse.me/games/freecell/guide/)**.

*Sources: [Solitaire Laboratory's FreeCell FAQ](http://www.solitairelaboratory.com/fcfaq.html) for the history and the one million games, and [Wikipedia](https://en.wikipedia.org/wiki/FreeCell) for the 99.999% estimate.*
