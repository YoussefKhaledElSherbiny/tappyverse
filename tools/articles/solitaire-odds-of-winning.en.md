**Short answer:** with a simple, careful strategy you can expect to win about half of your Draw 1 games and about one in six Draw 3 games. In theory far more deals can be won: about 90% in Draw 1 and 82% in Draw 3. The gap is there because you can't see the hidden cards.

## How we tested it

We wrote a small program that plays Klondike Solitaire by the same rules as the game on this site, with unlimited passes through the stock. It only uses what a person could see. It never peeks at face-down cards, never uses undo and never plans several moves ahead.

Then we gave it 100,000 random deals and had it play each one twice, once with Draw 1 and once with Draw 3.

## The results

| How the program played | Draw 1 | Draw 3 |
|---|---|---|
| Any legal move, picked at random* | 29.7% | 7.4% |
| Three bad habits together | 33.8% | 8.8% |
| Careful strategy | **52.6%** | **17.1%** |

*\*Tested on 25,000 deals. The others used all 100,000.*

Two things stand out. Draw 3 is about three times harder to win than Draw 1. And how you play matters: the careful strategy won far more often than random moves on both settings.

## Which habits cost you the most?

We took the careful strategy and broke one rule at a time.

| Change | Draw 1 | Draw 3 |
|---|---|---|
| Careful strategy, no changes | 52.6% | 17.1% |
| Sending every card to the foundations as soon as possible | 44.1% | 12.9% |
| Uncovering columns from left to right, not the longest hidden pile first | 44.6% | 14.0% |
| Emptying a column with no King ready to fill it | 51.4% | 15.8% |

**Rushing the foundations** was the most expensive habit. A red 5 sitting on the table may be the only place for a black 4. Once it goes up, that spot is gone.

**Ignoring the longest hidden pile** cost nearly as much. The columns on the right hide the most cards, so opening them early gives you more choices later.

**Emptying a column too soon** cost less than we expected, about one game in 100. It's still worth avoiding, because only a King can fill the gap.

## The strategy that won half its games

The careful player followed these rules, in this order:

1. Move Aces and Twos to the foundations straight away.
2. Move a higher card up only when both cards one rank lower in the other colour are already there.
3. If a move turns over a hidden card, make it. If there are several, pick the column with the most hidden cards.
4. Don't empty a column unless a King is ready to move in.
5. Play the top card of the waste pile if it fits on the table.
6. Draw from the stock only when nothing else works.
7. When completely stuck, move any card to the foundations that will go.

You can probably beat this. The program had no memory, no undo and no plan. A person can remember which cards are in the stock and think two or three moves ahead.

## Can every game of Solitaire be won?

No. Researchers Charlie Blake and Ian Gent studied this with a solver that knows where every card is. They found that about 90.5% of Draw 1 deals and 81.9% of Draw 3 deals can be won.

That means roughly one Draw 1 deal in ten is impossible, however well you play. In Draw 3 it's closer to one in five or six. So if you've tried everything, it may really be the cards.

## What is a good win rate?

- **Draw 1:** around 50% is solid. Much more than that, without undo, means you're planning ahead well.
- **Draw 3:** around 17% matches our careful program. Anything above 20% beats it.

If you use undo to try different lines, expect to do better, because undo lets you see cards you wouldn't normally know about.

**[Play Solitaire](https://tappyverse.me/games/solitaire/)** and choose Draw 1 or Draw 3, or read the **[full Solitaire guide](https://tappyverse.me/games/solitaire/guide/)**.

*Source: Blake and Gent, [The Winnability of Klondike Solitaire and Many Other Patience Games](https://arxiv.org/abs/1906.12314). Our own win rates are accurate to within about 0.3 percentage points, or 0.6 for the random player.*
