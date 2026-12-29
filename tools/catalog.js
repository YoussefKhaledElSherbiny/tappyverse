// Single source of truth for the games. Run `node tools/build.js` after editing.
// cat: Cards | Puzzle | Board. libs: extra scripts the game needs besides play.js.
module.exports = [
  {
    slug: 'solitaire', title: 'Solitaire', long: 'Klondike Solitaire', cat: 'Cards', acc: '#1f8a55', libs: ['cards'], badge: 'Most played',
    kw: 'klondike solitaire, free solitaire, solitaire online, card game',
    tagline: 'The classic Klondike card game. Draw 1 or draw 3.',
    desc: 'Klondike Solitaire is the patience game most people simply call Solitaire, and this version plays the way it should: smooth drag and drop, tap to auto-move, unlimited undo and a finish that flies every card home once the board is solved. Choose Draw 1 for a relaxing game or Draw 3 for the traditional challenge. Your game is saved automatically, so you can close the tab and pick up exactly where you left off.',
    how: [
      'Build four foundation piles, one per suit, from Ace up to King.',
      'In the seven tableau columns, stack cards in descending order with alternating colors (red on black, black on red).',
      'Move a face-up card, or a whole run of face-up cards, onto another column. Only a King can go into an empty column.',
      'Tap the stock in the top-left corner to deal new cards to the waste pile. When it runs out, tap again to turn the waste over.',
      'Tap any card to send it to the best legal spot automatically, or drag it where you want.'
    ],
    tips: ['Turn over face-down cards as early as you can: every hidden card is a card you can\'t plan around.', 'Don\'t rush cards to the foundations. A low card on the tableau can be the bridge you need later.', 'Empty a column only when you have a King ready to move into it.', 'In Draw 3, look ahead before cycling the stock: the order of the waste changes what you can reach.'],
    faq: [['What is the difference between Draw 1 and Draw 3?', 'Draw 1 turns one card from the stock at a time, so every card is reachable and far more games can be won. Draw 3 turns three cards and you can only play the top one, which is the harder, classic way to play.'], ['Is every Solitaire game winnable?', 'No. If you could see every card, about nine in ten Draw 1 deals and eight in ten Draw 3 deals could be solved. If you are stuck, use undo to try a different line or start a new deal.'], ['How is the score calculated?', 'You get 10 points for each card moved to a foundation, 5 for moving a card from the waste to the tableau and 5 for turning over a tableau card. Finishing quickly adds a time bonus.']]
  },
  {
    slug: 'spider-solitaire', title: 'Spider Solitaire', cat: 'Cards', acc: '#2f6f4f', libs: ['cards'],
    kw: 'spider solitaire, 1 suit, 2 suits, 4 suits, free spider solitaire',
    tagline: 'Build full runs from King to Ace. 1, 2 or 4 suits.',
    desc: 'Spider Solitaire uses two decks and ten columns. Your goal is to build complete runs from King down to Ace in a single suit; each finished run lifts off the table, and clearing all eight wins the game. Start with 1 suit to learn the flow, step up to 2 suits for a real puzzle, or take on 4 suits, the expert test. Undo, hints and automatic saving are all built in.',
    how: [
      'Move a card onto any card one rank higher, whatever its suit.',
      'Only runs of the same suit in descending order can be moved together.',
      'A complete run from King to Ace in one suit is removed from the table automatically.',
      'When you run out of moves, tap the stock to deal one new card onto every column. Every column must have at least one card first.',
      'Clear all eight runs to win.'
    ],
    tips: ['Build in the same suit whenever you have the choice; mixed-suit stacks get stuck.', 'Empty columns are your most powerful tool. Use them to untangle stacks, not as a parking spot.', 'Before dealing a new row, make every move that turns over a hidden card.', 'In 2 and 4 suit games, undo is your friend: try a line, and back out if it blocks you.'],
    faq: [['Which Spider Solitaire level should I play?', 'Start with 1 suit: nearly every game can be won and it teaches how runs work. 2 suits is a good daily challenge, and 4 suits is for experienced players.'], ['Why can\'t I deal new cards?', 'Spider Solitaire doesn\'t allow dealing while any column is empty. Move a card or a run into every empty column first.'], ['How does scoring work?', 'You start with 500 points, lose 1 point per move and gain 100 for each completed run. Fewer moves means a higher score.']]
  },
  {
    slug: 'freecell', title: 'FreeCell', cat: 'Cards', acc: '#18794e', libs: ['cards'],
    kw: 'freecell, freecell solitaire, free cell, freecell game numbers',
    tagline: 'Pure skill solitaire with four free cells. Every card face up.',
    desc: 'FreeCell is solitaire with no luck after the deal: all 52 cards are face up from the start, and four free cells give you room to plan. Our deals are numbered 1 to 32000 and match the classic numbered games, so you can replay a famous deal or challenge a friend to the same number. Safe cards move to the foundations automatically, and unlimited undo lets you explore every idea.',
    how: [
      'Build four foundations, one per suit, from Ace to King.',
      'On the eight columns, stack cards in descending order with alternating colors.',
      'Each of the four free cells (top left) can hold any single card.',
      'You can move several cards at once if there are enough free cells and empty columns to make the move one card at a time.',
      'Tap a card to move it to the best spot, or drag it.'
    ],
    tips: ['Free cells are precious: fill one only when it gets you closer to freeing an Ace or a low card.', 'An empty column is worth more than a free cell, because it can hold a whole run.', 'Plan to release Aces and Twos first; they block everything above them.', 'Stuck? Undo a few moves and try freeing a different column.'],
    faq: [['Is every FreeCell game solvable?', 'Almost. Of the original 32,000 numbered deals, only game #11982 is known to be impossible. Every other deal can be won.'], ['What does the game number mean?', 'Each number from 1 to 32000 always produces the same deal, using the same numbering as the classic FreeCell. Use "Game #" to play a specific one.'], ['How many cards can I move at once?', 'You can move (free cells + 1) cards, doubled for every empty column. With 2 free cells and 1 empty column you can move 6 cards.']]
  },
  {
    slug: 'mahjong', title: 'Mahjong Solitaire', cat: 'Puzzle', acc: '#c2410c', badge: 'Popular',
    kw: 'mahjong, mahjong solitaire, mahjong connect, tile matching game, free mahjong',
    tagline: 'Match pairs of free tiles to clear the classic turtle.',
    desc: 'Mahjong Solitaire is the relaxing tile-matching game played with the 144 tiles of a Mahjong set. Find two identical tiles that are free and tap them to remove the pair. Clear the board to win. Every deal is generated to be solvable, so a stuck game is always a question of order, never bad luck. Choose the classic Turtle, the Pyramid, or an Easy layout for a quick break.',
    how: [
      'Tap two matching tiles to remove them.',
      'A tile is free when nothing lies on top of it and its left or right side is open.',
      'Any flower matches any flower, and any season matches any season.',
      'Blocked tiles are shown slightly darker.',
      'If no pairs are left, shuffle the remaining tiles and keep playing.'
    ],
    tips: ['Work on the tallest stacks and the long rows first. They block the most tiles.', 'When three or four copies of a tile are free, think about which pair to take: the wrong one can bury the last copy.', 'Clearing the tiles at the far left and right ends of rows opens up the board quickly.', 'Use undo instead of a shuffle when you can: it keeps the solvable deal intact.'],
    faq: [['Is every Mahjong game winnable?', 'Yes. Each deal is built by removing pairs from a full board in reverse, so there is always at least one way to clear it.'], ['What does shuffle do?', 'Shuffle rearranges the tiles still on the board into a new layout that can still be solved. It is free when you have no moves left.'], ['Which tiles match?', 'Identical tiles match. The four flower tiles all match each other, and so do the four season tiles.']]
  },
  {
    slug: 'sudoku', title: 'Sudoku', cat: 'Puzzle', acc: '#3355ff', badge: 'Daily',
    kw: 'sudoku, free sudoku, daily sudoku, sudoku online, easy sudoku, hard sudoku',
    tagline: 'Fresh puzzles in four levels, plus a daily Sudoku.',
    desc: 'Play unlimited Sudoku with puzzles generated fresh for you, each with exactly one solution. Pick Easy, Medium, Hard or Expert, or play the Daily puzzle that everyone gets on the same day. Pencil notes, mistake checking, highlighted matching numbers and a count of how many of each digit remain make it comfortable on a phone or a big screen, and your game is saved automatically.',
    how: [
      'Fill the grid so every row, every column and every 3×3 box contains the digits 1 to 9 exactly once.',
      'Tap a cell, then tap a number. On a keyboard, use the arrow keys and type 1 to 9.',
      'Turn on Notes (or press N) to pencil in candidates.',
      'Wrong numbers turn red and count as a mistake. Finish with no mistakes for three stars.',
      'Stuck? A hint fills in one correct cell.'
    ],
    tips: ['Start with the rows, columns and boxes that are nearly full.', 'Pick a digit and scan the whole grid for where it can go: matching numbers are highlighted to help.', 'Use notes on harder puzzles. When a cell has a single candidate left, it\'s solved.', 'Placing a number clears it from the notes in its row, column and box automatically.'],
    faq: [['Does every puzzle have one solution?', 'Yes. Every puzzle is checked by a solver before you see it, so there is always exactly one correct answer and it can be found by logic.'], ['What is the daily Sudoku?', 'Once a day a new puzzle appears that is the same for every player. Its difficulty changes through the week.'], ['Can I play Sudoku with a keyboard?', 'Yes: arrow keys move, 1 to 9 place a number, Backspace erases, N turns notes on or off, and Ctrl+Z undoes.']]
  },
  {
    slug: 'block-puzzle', title: 'Block Puzzle', cat: 'Puzzle', acc: '#7048e8', badge: 'New',
    kw: 'block puzzle, block blast, wood block puzzle, 8x8 block game, free block puzzle',
    tagline: 'Fit the blocks, clear rows and columns, chase combos.',
    desc: 'Block Puzzle is easy to learn and hard to put down. Drag pieces onto the 8×8 board and fill complete rows or columns to clear them. Clear several lines at once, or keep clearing on consecutive moves, to build big combos. Clear the whole board for a bonus. The game ends when none of your three pieces fit, so think about the next piece as well as this one.',
    how: [
      'Drag one of the three pieces onto the board. Pieces can\'t be rotated.',
      'Fill a whole row or column to clear it.',
      'When all three pieces are placed, you get three new ones.',
      'Clearing lines on back-to-back moves builds a combo multiplier.',
      'The game ends when none of the remaining pieces fit.'
    ],
    tips: ['Keep space for the big pieces: the 3×3 square and the 5-long bars are the ones that end games.', 'Build along the edges and corners and keep the middle open.', 'Multi-line clears are worth far more than single lines.', 'If a piece only fits in one spot, place it before the board fills up.'],
    faq: [['Is there a time limit?', 'No. Take as long as you like for each move.'], ['How do I get a high score?', 'Clear two or more lines at once and keep clearing on consecutive moves. A full board clear adds 300 points.'], ['Can I continue after a game over?', 'Yes, once per game. Continue clears the middle of the board so you can keep playing.']]
  },
  {
    slug: 'daily-word', title: 'Daily Word', cat: 'Puzzle', acc: '#16a36a', badge: 'Daily',
    kw: 'daily word game, word puzzle, 5 letter word game, guess the word',
    tagline: 'Guess the hidden 5-letter word in six tries. New word every day.',
    desc: 'Daily Word is a quick word puzzle with one new hidden word every day, the same for everyone. You have six guesses to find the five-letter word, and each guess colors the letters to show how close you are. Keep your streak alive, compare your result with friends using the share button, and play unlimited practice words whenever you want more.',
    how: [
      'Type any five-letter word and press Enter.',
      'Green means the letter is in the word and in the right spot.',
      'Yellow means the letter is in the word but in a different spot.',
      'Gray means the letter is not in the word.',
      'Find the word within six guesses. A new daily word arrives at midnight.'
    ],
    tips: ['Open with a word that has several common vowels and consonants.', 'Use your second guess to test new letters rather than repeating known ones.', 'Remember letters can appear twice.', 'The keyboard shows every letter you have tried, colored by what you learned.'],
    faq: [['When does the daily word change?', 'At midnight in your own time zone.'], ['Can I play more than one word a day?', 'Yes. Tap Practice for unlimited extra words. Practice games don\'t affect your daily streak.'], ['How do I share my result?', 'After finishing the daily word, tap Share to copy a colored grid of your guesses without revealing the word.']]
  },
  {
    slug: 'chess', title: 'Chess', cat: 'Board', acc: '#8a5a2b', badge: 'Popular',
    kw: 'chess, play chess online, chess vs computer, free chess, chess for beginners',
    tagline: 'Play chess against the computer, from beginner to master.',
    desc: 'Play a full game of chess against the computer, right in your browser. Five levels range from a friendly Beginner that makes human-like mistakes to a Master that looks several moves ahead. Every rule is supported: castling, en passant, promotion, checkmate, stalemate and all the draw rules. Take back moves, ask for a hint, and choose to play White or Black.',
    how: [
      'Tap a piece to see where it can move, then tap a highlighted square. You can also drag pieces.',
      'Checkmate the computer\'s king: put it in check with no way to escape.',
      'Castle by moving your king two squares toward a rook.',
      'When a pawn reaches the last rank, choose the piece it becomes.',
      'Use Undo to take back your last move, and Hint for a suggestion.'
    ],
    tips: ['Control the center with pawns and pieces early.', 'Develop knights and bishops before moving the queen out.', 'Castle early to keep your king safe.', 'Before every move, check what your opponent is attacking.'],
    faq: [['How strong is the computer?', 'Level 1 is for complete beginners and makes deliberate mistakes. Level 3 plays solid club-level tactics. Level 5 searches several moves deep and is a real challenge for most players.'], ['Does it follow all chess rules?', 'Yes, including castling, en passant, underpromotion, checkmate, stalemate, threefold repetition, the fifty-move rule and insufficient material.'], ['Can I play as Black?', 'Yes. Choose White, Black or Random when you start a new game.']]
  },
  {
    slug: 'poker-grid', title: 'Poker Grid', cat: 'Cards', acc: '#1d4ed8', libs: ['cards'], badge: 'New daily',
    kw: 'poker puzzle, poker squares, daily card puzzle, poker hands game',
    tagline: 'A daily card puzzle: swap cards to make poker hands in every row and column. No betting, just logic.',
    desc: 'Poker Grid is our own daily card puzzle. Twenty-five cards sit in a 5×5 grid, and every row and every column is scored as a poker hand. You have twelve swaps: trade any two cards to turn pairs into full houses and scattered suits into flushes. Everyone gets the same grid each day, so you can compare scores with friends, and practice grids are unlimited. There is no money, no betting and nothing to buy: poker hands are only the scoring rules of the puzzle.',
    how: [
      'Tap a card, then tap another card to swap them. You have 12 swaps.',
      'Each of the 5 rows and 5 columns scores as a poker hand.',
      'Scores: pair 2, two pair 5, three of a kind 10, straight 15, flush 20, full house 25, four of a kind 50, straight flush 75, royal flush 100.',
      'Every swap changes one row and one column for each card, so look for moves that help both.',
      'Tap Finish whenever you are happy with your score, or keep going until your swaps run out.'
    ],
    tips: ['Flushes are worth more than straights and are easier to build in a grid: line up suits in rows and ranks in columns.', 'A full house (25) beats a flush (20). Pairs that share a row and column are gold.', 'The score labels at the end of every row and column update live, so try a swap and undo if it hurts.', 'Use your last swaps to rescue the rows and columns still showing a dash.'],
    faq: [['Is the daily Poker Grid the same for everyone?', 'Yes. Every player gets the same 25 cards each day, which makes it easy to compare scores. A new grid appears at midnight.'], ['What is a good score?', 'Try to beat 125. We had a simple program play 2,500 random grids, always taking the best single swap, and it averaged about 125 points. Only one grid in ten reached 167 or more.'], ['Can I play more than one grid a day?', 'Yes. Practice grids are unlimited and don\'t affect your daily streak.']]
  },
  {
    slug: 'number-crunch', title: 'Number Crunch', cat: 'Puzzle', acc: '#ea580c', badge: 'New daily',
    kw: 'math puzzle, make 24, number puzzle, daily math game, arithmetic game',
    tagline: 'Combine four numbers to hit the target. Five rounds a day, against the clock.',
    desc: 'Number Crunch is a quick daily math puzzle. Each round gives you four numbers and a target. Combine two numbers at a time with add, subtract, multiply or divide until a single number is left, and make it equal the target. Round one is always 24, and the targets get trickier from there. Finish all five rounds as fast as you can and share your time.',
    how: [
      'Tap a number, tap an operation (+ − × ÷), then tap a second number. They combine into one.',
      'Keep combining until only one number is left. If it matches the target, the round is solved.',
      'Division must come out even, and results must stay positive.',
      'Undo takes back one step; Reset starts the round again.',
      'Solve all five rounds to finish the daily challenge.'
    ],
    tips: ['Work backwards: if the target is 24, look for ways to make 4 and 6, 3 and 8, or 2 and 12.', 'Multiplication gets big numbers fast; subtraction and division bring them back.', 'Two equal numbers divide to 1, which is handy for multiplying something unchanged.', 'Stuck? A hint shows the next step of a working solution.'],
    faq: [['Does every round have a solution?', 'Yes. Every round is checked by a solver before it is used.'], ['Can I use the numbers in any order?', 'Yes. Combine any two numbers at a time, in any order.'], ['Is it the same puzzle for everyone?', 'The daily challenge is the same for every player. Practice rounds are random.']]
  },
  {
    slug: 'paint-spill', title: 'Paint Spill', cat: 'Puzzle', acc: '#7c3aed', badge: 'New daily',
    kw: 'flood fill game, color flood puzzle, daily color puzzle, paint puzzle, flood it style game',
    tagline: 'Grow a spill of paint from the corner until the whole board is one colour. Beat the daily par.',
    desc: 'Paint Spill is a quick daily colour puzzle. The board is a 12 by 12 grid of six colours, and your spill starts in the top-left corner. Each move recolours the whole spill, and it soaks up every touching square of the colour you pick. Fill the entire board in as few moves as you can. Everyone gets the same board each day, with a par set by a computer player, so you can compare scores with friends.',
    how: [
      'Your spill is the patch of colour joined to the top-left corner.',
      'Tap a colour button below the board, or tap any square on the board to pick its colour.',
      'The spill turns that colour and swallows every touching square of the same colour.',
      'Keep going until the whole board is one colour. Fewer moves is better.',
      'Match or beat par for three stars. Undo takes back a move; Reset starts the board again.'
    ],
    tips: ['Look past the next move: pick the colour that opens up the biggest patches behind it, not just the most squares right now.', 'Head for the far corner early. Spreading across the middle of the board leaves more colours touching your edge.', 'A colour that has disappeared from the board is never worth picking again.', 'Stuck? A hint lights up the colour the computer player would choose.'],
    faq: [['How is par set?', 'A computer player looks two moves ahead and picks the colour that grows the spill most. Its move count is par. Good players can often beat it.'], ['Is it the same board for everyone?', 'Yes. The daily board is the same for every player and changes at midnight. Practice boards are random.'], ['Can I play on my phone?', 'Yes. Paint Spill works in any modern browser on phones, tablets and computers, and the number keys 1 to 6 pick colours on a keyboard.']]
  },
  {
    slug: 'hidden-pixels', title: 'Hidden Pixels', cat: 'Puzzle', acc: '#2a3350', badge: 'New daily',
    kw: 'picture logic puzzle, grid logic game, daily logic puzzle, paint by numbers logic, pixel puzzle',
    tagline: 'Use the number clues to fill in the grid and reveal a hidden pixel picture. A new puzzle every day.',
    desc: 'Hidden Pixels is a picture-logic puzzle. Every row and column has a list of numbers, and each number is a run of filled squares in that line, in order, with at least one empty square between runs. Work out which squares are filled using logic alone and a pixel picture appears. Every puzzle is checked by a solver before you see it, so it always has exactly one answer and never needs a guess. Everyone gets the same 10 by 10 puzzle each day, and practice puzzles come in 5 by 5, 10 by 10 and 15 by 15.',
    how: [
      'The numbers beside a row, or above a column, are the lengths of the runs of filled squares in that line, in order.',
      'Runs are separated by at least one empty square. A 0 means the whole line is empty.',
      'Tap a square to fill it. Switch to Mark × to put a cross on squares you know are empty. On a computer, right-click marks a cross.',
      'Drag across a row or column to fill or mark several squares at once.',
      'A clue fades when its line matches. Solve every row and column to reveal the picture.'
    ],
    tips: ['Start with big numbers. In a 10-square line, a run of 7 must cover the middle four squares wherever it sits.', 'Add the runs plus the gaps between them: if the total equals the line length, the whole line is fixed.', 'Cross out squares as soon as you know they are empty. Crosses are what unlock the next line.', 'Stuck? A hint fixes a wrong square if you have one, otherwise it reveals a filled square.'],
    faq: [['Does every puzzle have one answer?', 'Yes. Each puzzle is generated and then solved line by line by a computer before it is used, so it has exactly one solution that you can reach without guessing.'], ['Is it the same puzzle for everyone?', 'The daily puzzle is the same for every player and changes at midnight. Practice puzzles are random.'], ['Can I play on my phone?', 'Yes. Hidden Pixels works in any modern browser on phones, tablets and computers. Drag along a line to fill several squares.']]
  },
  {
    slug: 'pipe-turn', title: 'Pipe Turn', cat: 'Puzzle', acc: '#1f4f73', badge: 'New daily',
    kw: 'pipe puzzle, rotate pipes game, connect the pipes, plumbing puzzle, daily pipe puzzle',
    tagline: 'Turn the pipe tiles until water from the centre reaches every tile with no leaks. Beat the daily par.',
    desc: 'Pipe Turn is a quick daily rotation puzzle. Every tile holds a piece of pipe: an end, a straight, a bend, a T or a cross. Tap a tile to turn it a quarter turn. Water flows from the yellow tile in the centre, and your goal is to connect every tile into one network with no open ends. Each board is built from a single connected pipe network, so a full solution always exists. Everyone gets the same 7 by 7 board each day with a par for the number of turns, and practice boards come in 5 by 5, 7 by 7 and 9 by 9.',
    how: [
      'Water starts at the yellow tile in the centre. Lit pipes show where it reaches.',
      'Tap a tile to turn it clockwise. On a computer, right-click or Shift-click turns it the other way.',
      'Connect every tile so the water reaches the whole board.',
      'No pipe may point at an edge of the board or at a tile that does not connect back.',
      'Finish in par turns or fewer for three stars. Undo takes back a turn.'
    ],
    tips: ['Start at the edges and corners: a pipe there has fewer ways to face, often only one.', 'End pieces (dead ends) never point at each other, or the water would be trapped in two tiles.', 'A straight pipe on an edge must run along it, not into it.', 'Stuck? A hint turns one wrong tile into its place.'],
    faq: [['How is par set?', 'Par is the number of turns needed to rotate every tile from its starting position to the board it was built from. Turning a tile the other way with right-click counts as one turn, so you can sometimes beat par.'], ['Is it the same board for everyone?', 'Yes. The daily board is the same for every player and changes at midnight. Practice boards are random.'], ['Does every board have a solution?', 'Yes. Each board starts as a complete pipe network with every tile connected, and the tiles are then turned at random.']]
  },
  {
    slug: 'star-grid', title: 'Star Grid', cat: 'Puzzle', acc: '#b45309', badge: 'New daily',
    kw: 'star puzzle, star battle style puzzle, daily logic puzzle, star grid game, place the stars puzzle',
    tagline: 'Place one star in every row, column and coloured region, with no two stars touching. A new grid every day.',
    desc: 'Star Grid is a short daily logic puzzle. The board is split into coloured regions, and your job is to place exactly one star in every row, every column and every region. Stars may never touch, not even at a corner. Every puzzle is checked by a solver before you see it, so it has exactly one answer and can be finished by reasoning alone, with no guessing. Everyone gets the same 6 by 6 grid each day, and practice grids come in 5 by 5, 6 by 6 and 8 by 8.',
    how: [
      'Each row, each column and each coloured region needs exactly one star.',
      'Stars may not touch each other, including diagonally.',
      'Tap a square once to mark it with a dot (no star here), and tap again to place a star. A third tap clears it. On a computer, right-click places or removes a star directly.',
      'Stars that break a rule turn red, so mistakes are easy to spot.',
      'The puzzle is solved the moment every star is in place. Undo takes back a move, and a hint fixes or reveals one star.'
    ],
    tips: ['Start with the smallest region: its star has only a few possible squares.', 'If a region sits entirely inside one row or column, that row or column has no star outside the region, so dot the rest of it.', 'Every square touching a star can be dotted straight away.', 'When two regions fit inside the same two rows, those two rows are used up, so dot every other square in them.'],
    faq: [['Does every puzzle have one answer?', 'Yes. Each grid is checked by a solver before it is shown, and only grids with exactly one solution are used.'], ['Is the daily puzzle the same for everyone?', 'Yes. The daily grid is the same for every player and changes at midnight. Practice grids are random.'], ['What do the dots do?', 'Dots are notes for squares you have ruled out. They are never required, but they make the logic much easier to follow.']]
  },
  {
    slug: 'glow-grid', title: 'Glow Grid', cat: 'Puzzle', acc: '#4338ca', badge: 'New daily',
    kw: 'light up puzzle, lights puzzle game, flip tiles puzzle, daily light puzzle, glow grid game',
    tagline: 'Tap a tile to flip it and its neighbours. Light up the whole board in as few taps as you can.',
    desc: 'Glow Grid is a quick daily switching puzzle. Every tap flips the tile you touch and the tiles directly above, below, left and right of it: dark tiles light up and lit tiles go dark. Your goal is to light the whole board. Par is the smallest number of taps that solves the board, worked out exactly by the game, so matching it means you found a perfect solution. Everyone gets the same 5 by 5 board each day, and practice boards come in 4 by 4, 5 by 5 and 6 by 6.',
    how: [
      'Tap a tile to flip it and the up to four tiles that touch its sides.',
      'Light up every tile on the board to win.',
      'Finish in par taps for three stars. Par is the true minimum for that board.',
      'Undo takes back a tap. A hint outlines one tile that belongs to a shortest solution from where you are now.'
    ],
    tips: ['Tapping the same tile twice cancels out, so a shortest solution never taps any tile more than once.', 'The order of taps does not matter, only which tiles you tap.', 'Work row by row: fix the top row by tapping tiles in the row below it, then repeat downwards. Whatever is left in the bottom row tells you which top-row tiles to tap first.', 'Corners affect only three tiles and edges four, so they are good for small fixes.'],
    faq: [['Is par really the minimum?', 'Yes. The game solves each board exactly and par is the smallest number of taps that lights every tile.'], ['Is the daily board the same for everyone?', 'Yes. The daily board is the same for every player and changes at midnight. Practice boards are random.'], ['Does the order of taps matter?', 'No. Each tap flips the same tiles whenever you make it, so only the set of tiles you tap counts.']]
  },
  {
    slug: 'tile-shift', title: 'Tile Shift', cat: 'Puzzle', acc: '#0f766e', badge: 'New daily',
    kw: 'sliding puzzle, 8 puzzle, slide puzzle online, number sliding puzzle, daily sliding puzzle, tile shift game',
    tagline: 'Slide the numbered tiles into order from 1 to 8 in as few moves as you can.',
    desc: 'Tile Shift is a daily sliding puzzle on a 3 by 3 board. Eight numbered tiles and one gap: tap a tile next to the gap to slide it in, and keep going until the numbers read 1 to 8 in order with the gap in the bottom right corner. Par is the fewest slides that can solve the board, worked out exactly by the game, so matching it means a perfect solve. Everyone gets the same board each day, and practice boards come in easy, medium and hard.',
    how: [
      'Tap any tile next to the empty space to slide it into the gap.',
      'Put the tiles in order: 1 2 3 on the top row, 4 5 6 in the middle, 7 8 on the bottom with the gap in the corner.',
      'Finish in par slides for three stars. Par is the true minimum for that board.',
      'Undo takes back a slide. A hint outlines a tile that moves you one step closer along a shortest solution.'
    ],
    tips: ['Solve the top row first, then the left column, and the last four tiles fall into place with a little rotating.', 'Tiles that are already in their home spot turn green, so you can see your progress at a glance.', 'Moving a tile back and forth wastes two slides. Plan a few moves ahead before tapping.', 'The line under the board shows the fewest slides still needed, so you can tell if a move took you closer or further away.'],
    faq: [['Is par really the minimum?', 'Yes. The game knows the exact shortest solution for every one of the 181,440 possible boards, and par is that number for today\'s board.'], ['Is the daily board the same for everyone?', 'Yes. The daily board is the same for every player and changes at midnight. Practice boards are random at the level you choose.'], ['Can every board be solved?', 'Every board the game gives you can be solved. The hardest possible 3 by 3 board needs 31 slides.']]
  },
  {
    slug: 'tube-sort', title: 'Tube Sort', cat: 'Puzzle', acc: '#7c3aed', badge: 'New daily',
    kw: 'ball sort puzzle, color sort game, sort balls in tubes, water sort puzzle, daily sorting puzzle, tube sort game',
    tagline: 'Pour coloured balls between tubes until every tube holds a single colour, in as few moves as you can.',
    desc: 'Tube Sort is a calm daily sorting puzzle. Coloured balls are mixed across several tubes, with two empty tubes to work with. Tap a tube to lift its top balls and tap another to pour them in: balls can only land on an empty tube or on the same colour, and each tube holds four. Sort every colour into its own tube to win. Par is the fewest pours that can solve the board, worked out exactly by the game, so matching it means a perfect solve. Everyone gets the same board each day, and practice boards come in four levels from 4 to 7 colours.',
    how: [
      'Tap a tube to pick up its top ball, together with any balls of the same colour right under it.',
      'Tap another tube to pour. Balls can go into an empty tube or onto a ball of the same colour, and a tube holds four balls.',
      'Fill every tube with a single colour to win. Finish in par pours for three stars.',
      'Undo takes back a pour. A hint lifts a tube and lights up where to pour, following a shortest solution.'
    ],
    tips: ['Keep at least one tube empty as long as you can: it is your most valuable space.', 'Before pouring, check where the balls underneath will go next, so a move does not bury a colour you need.', 'Pouring several same-coloured balls at once counts as one move, so group colours on top of each other.', 'The line under the board shows the fewest moves still needed, and warns you if a move has made the board impossible, so you know when to undo.'],
    faq: [['Is par really the minimum?', 'Yes. The game searches every possible sequence of pours and par is the length of the shortest one.'], ['Is every board solvable?', 'Yes. The game only gives you boards it has solved itself. If you get stuck, undo: the game tells you when no solution is left from your current position.'], ['Is the daily board the same for everyone?', 'Yes. The daily board has six colours, is the same for every player and changes at midnight. Practice boards are random.']]
  },
  {
    slug: 'sun-moon', title: 'Sun & Moon', cat: 'Puzzle', acc: '#d97706', badge: 'New daily',
    kw: 'binary puzzle, takuzu, binairo, sun and moon puzzle, logic grid puzzle, daily logic puzzle, 0h h1 style puzzle',
    tagline: 'Fill the grid with suns and moons: no three alike in a line, and the same number of each in every row and column.',
    desc: 'Sun & Moon is a daily logic puzzle in the binary puzzle family. Each square holds a sun or a moon. Two rules decide everything: no more than two of the same may sit next to each other in a row or column, and every row and column holds as many suns as moons. Every puzzle has exactly one solution and can be solved by reasoning alone, with no guessing. The daily grid is 6 by 6, or 8 by 8 every third day, and practice grids come in 6 by 6, 8 by 8 and 10 by 10.',
    how: [
      'Tap an empty square once for a sun, twice for a moon and a third time to clear it. Outlined squares are fixed clues.',
      'Never place three suns or three moons side by side in a row or column.',
      'Every row and every column must end with as many suns as moons.',
      'Squares that break a rule are outlined in red. A hint reveals one correct square, or corrects a wrong one first.'
    ],
    tips: ['Two alike side by side are always closed in by the opposite at both ends.', 'A gap between two alike, such as sun, empty, sun, must be the opposite.', 'Once a line has its full share of suns, every empty square left in it is a moon, and the other way round.', 'When stuck, imagine a sun in a square and follow the rules: if a line breaks, that square must be a moon.'],
    faq: [['Does every puzzle have one solution?', 'Yes. Each grid is checked to have exactly one solution, and it can be reached by logic without guessing.'], ['Is the daily puzzle the same for everyone?', 'Yes. The daily grid is the same for every player and changes at midnight. Practice grids are random.'], ['How are stars given?', 'Solve without hints for three stars, with one hint for two, and with more for one. Your time is shown too.']]
  }
];
