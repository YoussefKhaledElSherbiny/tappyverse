# Uploading Tappyverse games to game portals

Game portals show your games to millions of players and pay you a share of the ad money your games earn there. Every game already comes packaged with each portal's ad system wired in (an ad before play and between replays, plus the rewarded "Continue" button), and with no links out to other sites, which both portals require.

To rebuild after changing a game: `node tools/package.js` (zips) and `node tools/make-portal-art.js` (cover images). Everything lands in `dist/`, which is not uploaded to the website.

## CrazyGames
1. Sign up at **developer.crazygames.com** and fill in your payout details.
2. Click **Submit a game**, then for each game:
   - **Game file:** upload `dist/crazygames/<game>.zip` ("HTML5" type).
   - **Covers:** `dist/covers/<game>/1920x1080.png`, `800x1200.png` and `800x800.png`.
   - Copy the title, description, controls and tags from the list below.
3. CrazyGames tests each game first ("Basic launch"); games that players like get promoted to the full site.

Start with the strongest 4–5 games (Bubble Pop, Daily Word, Tile Match, Water Sort, Solitaire) rather than all 18 at once.

## GameDistribution
GameDistribution puts your games on thousands of partner sites.
1. Sign up at **gamedistribution.com** as a developer.
2. For each game, click **Upload new game** to create it. GameDistribution then shows a **Game ID**.
3. Send me the Game IDs (or put them in `tools/portals.json`, like `{"gamedistribution": {"bubble-pop": "abc123..."}}`), and I'll rebuild the zips with the IDs inside.
4. Upload `dist/gamedistribution/<game>.zip` and the covers `512x512.png`, `512x384.png` and `200x120.png` from `dist/covers/<game>/`.
5. Submit for QA. GameDistribution checks the ads work before publishing.

## Game details to copy

### Sky Hopper
- **Files:** `sky-hopper.zip`, covers in `dist/covers/sky-hopper/`
- **Category:** Arcade · **Orientation:** portrait · **Devices:** desktop and mobile
- **Tags:** one tap, flying, endless
- **Short description:** Flap through the pipes, grab coins, chase medals.
- **Description:** Sky Hopper is a free one-tap flying game. Tap to flap your little bird through gaps in colorful pipes — and don’t smack the ceiling. Grab coins floating in the gaps for bonus points. The sky shifts as you climb, gaps tighten, and medals mark your best runs.
- **Controls:** Tap / click — flap; Space or ↑ — flap

### Number Merge
- **Files:** `number-merge.zip`, covers in `dist/covers/number-merge/`
- **Category:** Puzzle · **Orientation:** portrait · **Devices:** desktop and mobile
- **Tags:** 2048 style, numbers, merge
- **Short description:** Slide, merge and double your way past 2048.
- **Description:** Number Merge is a relaxing sliding-number puzzle. Swipe to move every tile at once; two tiles with the same number merge into one with double the value. Hit 2048 and keep going — and if you mis-slide, undo once with Space before the next tile spawns.
- **Controls:** Swipe — slide tiles; Arrow keys / WASD — slide tiles; Space — undo last move

### Neon Dash
- **Files:** `neon-dash.zip`, covers in `dist/covers/neon-dash/`
- **Category:** Action · **Orientation:** landscape · **Devices:** desktop and mobile
- **Tags:** runner, jump, rhythm
- **Short description:** Jump, skim spikes and boost through a synthwave city.
- **Description:** Neon Dash is a fast endless runner set in a glowing retro city. Your cube runs on its own — you time the jumps. Leap over spikes, hop onto walls, skim hazards for near-miss bonuses, hit cyan boost pads, and bank coins for a magnet every 15 pickups.
- **Controls:** Tap / click — jump (tap again mid-air to double jump); Space or ↑ — jump

### Brick Blitz
- **Files:** `brick-blitz.zip`, covers in `dist/covers/brick-blitz/`
- **Category:** Arcade · **Orientation:** portrait · **Devices:** desktop and mobile
- **Tags:** breakout style, paddle, ball
- **Short description:** Smash bricks, fire lasers, chain combos.
- **Description:** Brick Blitz is a modern take on the classic brick breaker. Bounce the ball off your paddle to smash glowing bricks across unique layouts. Catch power-ups for a wider paddle, multi-ball, laser barrage, sticky paddle or an extra life — and chain breaks fast for combo multipliers.
- **Controls:** Drag / move mouse — steer paddle; ← → or A D — steer paddle; Tap / Space — launch ball

### Snake Rush
- **Files:** `snake-rush.zip`, covers in `dist/covers/snake-rush/`
- **Category:** Arcade · **Orientation:** portrait · **Devices:** desktop and mobile
- **Tags:** snake, retro, classic
- **Short description:** Eat apples, blueberries and stars — grow without crashing.
- **Description:** Snake Rush is the classic snake game rebuilt with smooth movement on a bigger board. Eat apples to grow, blueberries for score without length, and golden stars every five apples before they vanish. Hit length milestones at 10, 20 and 30 for a power moment — and don’t bite your tail.
- **Controls:** Swipe — turn; Arrow keys / WASD — turn

### Color Rush
- **Files:** `color-rush.zip`, covers in `dist/covers/color-rush/`
- **Category:** Puzzle · **Orientation:** portrait · **Devices:** desktop and mobile
- **Tags:** reaction, color, brain
- **Short description:** Tap the ink color, not the word. Three lives. No mercy.
- **Description:** Color Rush is a quick reaction and brain-training game. A color word appears in a different ink color — tap the button that matches the ink, not what the word says. You get three lives; wrong taps and timeouts cost one. Streak every 8 restores a life. New colors unlock as you score, and sometimes the rule flips.
- **Controls:** Tap — pick a color; Keys 1 2 3 4 — pick a color

### Stack Tower
- **Files:** `stack-tower.zip`, covers in `dist/covers/stack-tower/`
- **Category:** Casual · **Orientation:** portrait · **Devices:** desktop and mobile
- **Tags:** stacking, one tap, timing
- **Short description:** Drop blocks with perfect timing — ghost guide included.
- **Description:** Stack Tower is a simple, addictive timing game. Blocks slide in from the sides — tap to drop each one onto the tower. A ghost preview shows where you’ll land. Perfect stacks keep width; overhang gets sliced off. Every 10 floors grants bonus width, and tall towers start to sway.
- **Controls:** Tap / click — drop block; Space — drop block

### Block Pop
- **Files:** `block-pop.zip`, covers in `dist/covers/block-pop/`
- **Category:** Puzzle · **Orientation:** portrait · **Devices:** desktop and mobile
- **Tags:** blocks, grid, puzzle
- **Short description:** Drag blocks onto the board, clear lines, chain combos.
- **Description:** Block Pop is a relaxing block puzzle game. Drag three pieces at a time onto an 8×8 board. Fill a whole row or column and it pops. Clear several lines at once for big bonuses, keep clearing on every move for a combo streak, and wipe the whole board for a huge reward. There’s no timer, so take your time. The run ends when none of your pieces fit.
- **Controls:** Drag — move a block onto the board; Release — drop it

### Sudoku
- **Files:** `sudoku.zip`, covers in `dist/covers/sudoku/`
- **Category:** Puzzle · **Orientation:** portrait · **Devices:** desktop and mobile
- **Tags:** numbers, logic, brain
- **Short description:** Classic 9×9 number puzzles: Easy, Medium and Hard back to back.
- **Description:** Play free Sudoku online, with a fresh puzzle every time. Each grid is generated with exactly one solution. Fill every row, column and 3×3 box with the numbers 1 to 9. Use pencil mode for notes, watch the remaining-count under each number, and solve Easy, Medium and Hard in a row. Fast, clean solves earn the biggest scores; three mistakes end the run.
- **Controls:** Tap — select a cell; Tap a number — fill it in; 1–9 keys — fill in; Arrow keys — move; F — toggle pencil notes

### Mine Hunt
- **Files:** `mine-hunt.zip`, covers in `dist/covers/mine-hunt/`
- **Category:** Puzzle · **Orientation:** portrait · **Devices:** desktop and mobile
- **Tags:** logic, classic, minesweeper style
- **Short description:** Dig safely, flag the mines, clear the field. Classic logic, fresh look.
- **Description:** Mine Hunt is a free minesweeper-style logic game. Dig squares on a grassy field; each number tells you how many mines touch that square. Flag the mines with a long-press or Flag mode, and tap a satisfied number to open all its neighbours at once. Your first dig is always safe. Clear the field to move to the next round, and each round adds more mines.
- **Controls:** Tap — dig a square; Long-press — plant a flag; Arrow keys + Space — dig; F — flag

### Memory Flip
- **Files:** `memory-flip.zip`, covers in `dist/covers/memory-flip/`
- **Category:** Casual · **Orientation:** portrait · **Devices:** desktop and mobile
- **Tags:** memory, cards, kids
- **Short description:** Peek, remember, match every pair before the clock runs out.
- **Description:** Memory Flip is a quick memory card-matching game for all ages. Every level starts with a short peek at the cards before they flip face down. Then turn two at a time to find matching pairs. Back-to-back matches build a streak that earns bonus points and extra seconds. The grid grows from 12 to 36 cards as you go.
- **Controls:** Tap — flip a card

### Orbit Blaster
- **Files:** `orbit-blaster.zip`, covers in `dist/covers/orbit-blaster/`
- **Category:** Action · **Orientation:** portrait · **Devices:** desktop and mobile
- **Tags:** space, shooter, bullet hell
- **Short description:** Auto-fire space shooter: dodge, power up, beat the boss waves.
- **Description:** Orbit Blaster is a fast arcade space shooter that fits one hand. Your ship fires on its own, so you just steer. Blast asteroids, zig-zagging drones and gunships, grab power-ups for spread shot, shields and extra lives, and face a boss mothership every fifth wave. Each wave is faster and busier than the last.
- **Controls:** Drag — steer the ship; ← → or A D — steer

### Solitaire
- **Files:** `solitaire.zip`, covers in `dist/covers/solitaire/`
- **Category:** Card / Board · **Orientation:** portrait · **Devices:** desktop and mobile
- **Tags:** card, klondike, classic, patience
- **Short description:** Classic Klondike solitaire: tap to auto-move, drag to stack, auto-finish.
- **Description:** Play classic Klondike Solitaire free in your browser. Build the four foundations up from Ace to King by suit, and stack the seven tableau columns down in alternating colors. Tap any card to send it to the best spot automatically, or drag it yourself. Draw one card at a time from the stock, and when every card is face up the game finishes itself. Fewer moves and a faster finish mean a bigger score.
- **Controls:** Tap a card — auto-move it; Drag — move a card or stack; Tap the deck — draw a card

### Four in a Row
- **Files:** `four-in-a-row.zip`, covers in `dist/covers/four-in-a-row/`
- **Category:** Card / Board · **Orientation:** portrait · **Devices:** desktop and mobile
- **Tags:** board, connect 4 style, strategy, ai
- **Short description:** Connect four discs before the AI does, and it gets smarter every round.
- **Description:** Four in a Row is the classic connect-four strategy game against a computer opponent. Drop red discs into the grid and line up four across, down or diagonally before the AI lines up its yellow discs. Every win moves you to a tougher round where the AI thinks more moves ahead. How many rounds can you win in a row?
- **Controls:** Tap a column — drop a disc; ← → then Space — drop a disc; 1–7 keys — drop in that column

### Daily Word
- **Files:** `daily-word.zip`, covers in `dist/covers/daily-word/`
- **Category:** Puzzle · **Orientation:** portrait · **Devices:** desktop and mobile
- **Tags:** word, daily, puzzle, vocabulary
- **Short description:** Guess the hidden 5-letter word in six tries. New word every day.
- **Description:** Daily Word is a free word-guessing puzzle. You get six tries to find a hidden five-letter word. After each guess the tiles change color: green means the letter is in the right spot, gold means it is in the word but somewhere else. Everyone gets the same word each day, and once you solve it you can keep going with unlimited bonus words to build your score.
- **Controls:** Type or tap letters — fill in a guess; Enter — submit; Backspace — delete a letter

### Tile Match
- **Files:** `tile-match.zip`, covers in `dist/covers/tile-match/`
- **Category:** Puzzle · **Orientation:** portrait · **Devices:** desktop and mobile
- **Tags:** tile, match 3, mahjong style, relaxing
- **Short description:** Tap tiles, match three of a kind, clear the stacked board.
- **Description:** Tile Match is a relaxing triple-matching puzzle with stacked tiles. Tap an uncovered tile to drop it into the tray at the bottom; three matching tiles in the tray clear away. Plan ahead, because if the seven-slot tray fills up the game ends. Each level adds more layers and more tile types, and Undo and Shuffle boosters help you out of tight spots.
- **Controls:** Tap a tile — move it to the tray; Undo / Shuffle buttons — boosters

### Bubble Pop
- **Files:** `bubble-pop.zip`, covers in `dist/covers/bubble-pop/`
- **Category:** Arcade · **Orientation:** portrait · **Devices:** desktop and mobile
- **Tags:** bubble shooter, match 3, aim, classic
- **Short description:** Aim, bounce and pop bubbles in groups of three or more.
- **Description:** Bubble Pop is a classic-style bubble shooter. Aim with your finger or mouse and release to fire. Hit a group of three or more bubbles of the same color to pop them, and any bubbles left hanging fall for bonus points. Bank shots off the walls to reach tricky spots. Miss too often and a new row pushes down; clear the whole board for a big bonus.
- **Controls:** Drag / move — aim; Release / click — shoot; ← → then Space — aim and shoot; Tap the next bubble — swap colors

### Water Sort
- **Files:** `water-sort.zip`, covers in `dist/covers/water-sort/`
- **Category:** Puzzle · **Orientation:** portrait · **Devices:** desktop and mobile
- **Tags:** sorting, color, logic, relaxing
- **Short description:** Pour colored water between tubes until every color is sorted.
- **Description:** Water Sort is a calm color-sorting puzzle. Tap a tube, then tap another to pour. You can only pour onto the same color or into an empty tube, and each tube holds four layers. Sort every color into its own tube to finish the level. Levels add more colors as you go, and Undo gets you out of a dead end.
- **Controls:** Tap a tube — pick it up; Tap another tube — pour; Undo / Restart buttons
