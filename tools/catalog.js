// Single source of truth for the games. Run `node tools/build.js` after editing.
module.exports = [
  {
    slug: 'sky-hopper', title: 'Sky Hopper', cat: 'Arcade', badge: 'Hot', w: 400, h: 700,
    tagline: 'Flap through the pipes, grab coins, chase medals.',
    desc: 'Sky Hopper is a free one-tap flying game. Tap to flap your little bird through gaps in colorful pipes — and don\u2019t smack the ceiling. Grab coins floating in the gaps for bonus points. The sky shifts as you climb, gaps tighten, and medals mark your best runs.',
    controls: ['Tap / click — flap', 'Space or \u2191 — flap'],
    tips: ['Short, steady taps beat panicked mashing.', 'Aim for coins in the middle of each gap.', 'Watch the ceiling — high flaps can clip it.'],
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fb8ff"/><stop offset="1" stop-color="#bff0ff"/></linearGradient><linearGradient id="p" x1="0" x2="1"><stop offset="0" stop-color="#2f9e44"/><stop offset=".35" stop-color="#8ce99a"/><stop offset="1" stop-color="#40c057"/></linearGradient></defs><rect width="400" height="300" fill="url(#a)"/><circle cx="320" cy="60" r="34" fill="#fff2a8"/><g fill="#fff"><circle cx="70" cy="70" r="20"/><circle cx="95" cy="60" r="26"/><circle cx="122" cy="72" r="18"/><circle cx="250" cy="120" r="14"/><circle cx="270" cy="112" r="18"/></g><circle cx="60" cy="300" r="90" fill="#7bd389"/><circle cx="340" cy="310" r="110" fill="#5cbf6e"/><rect x="230" y="0" width="60" height="95" fill="url(#p)"/><rect x="224" y="78" width="72" height="22" rx="5" fill="url(#p)" stroke="#2b8a3e" stroke-width="3"/><rect x="230" y="200" width="60" height="100" fill="url(#p)"/><rect x="224" y="196" width="72" height="22" rx="5" fill="url(#p)" stroke="#2b8a3e" stroke-width="3"/><rect y="270" width="400" height="30" fill="#e8c27a"/><rect y="266" width="400" height="10" fill="#6cc04a"/><g transform="translate(150 150) rotate(-15)"><ellipse rx="34" ry="29" fill="#ffcf33"/><ellipse cx="3" cy="10" rx="20" ry="13" fill="#ffe48a"/><path d="M27 -3 L50 5 L27 13Z" fill="#ff8c1a"/><circle cx="13" cy="-10" r="11" fill="#fff"/><circle cx="17" cy="-10" r="5.5" fill="#222"/><ellipse cx="-10" cy="-2" rx="18" ry="10" transform="rotate(-25)" fill="#ffb000"/></g><g fill="#fff" opacity=".8"><circle cx="105" cy="168" r="5"/><circle cx="92" cy="176" r="3.5"/></g></svg>`
  },
  {
    slug: 'number-merge', title: 'Number Merge', cat: 'Puzzle', badge: 'Popular', w: 440, h: 440,
    tagline: 'Slide, merge and double your way past 2048.',
    desc: 'Number Merge is a relaxing sliding-number puzzle. Swipe to move every tile at once; two tiles with the same number merge into one with double the value. Hit 2048 and keep going — and if you mis-slide, undo once with Space before the next tile spawns.',
    controls: ['Swipe — slide tiles', 'Arrow keys / WASD — slide tiles', 'Space — undo last move'],
    tips: ['Keep your biggest tile in a corner.', 'Favor two directions and avoid the third.', 'Save undo for a move that would brick the board.'],
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b3fd1"/><stop offset="1" stop-color="#22184a"/></linearGradient></defs><rect width="400" height="300" fill="url(#b)"/><g transform="translate(95 45)"><rect width="210" height="210" rx="18" fill="#2b1f5c"/><g font-family="Fredoka,Arial,sans-serif" font-weight="800" text-anchor="middle"><rect x="10" y="10" width="90" height="90" rx="14" fill="#ff3d7f"/><text x="55" y="70" font-size="40" fill="#fff">64</text><rect x="110" y="10" width="90" height="90" rx="14" fill="#c86bff"/><text x="155" y="68" font-size="34" fill="#fff">128</text><rect x="10" y="110" width="90" height="90" rx="14" fill="#ffb36b"/><text x="55" y="170" font-size="42" fill="#fff">8</text><rect x="110" y="110" width="90" height="90" rx="14" fill="#18d39e"/><text x="155" y="166" font-size="28" fill="#fff">2048</text></g></g><g fill="#ffd43b"><path d="M60 70l6 14 15 2-11 10 3 15-13-7-13 7 3-15-11-10 15-2z"/><path d="M340 210l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z"/></g><g fill="#fff" opacity=".5"><circle cx="340" cy="70" r="5"/><circle cx="58" cy="230" r="4"/></g></svg>`
  },
  {
    slug: 'neon-dash', title: 'Neon Dash', cat: 'Action', badge: 'New', w: 800, h: 450,
    tagline: 'Jump, skim spikes and boost through a synthwave city.',
    desc: 'Neon Dash is a fast endless runner set in a glowing retro city. Your cube runs on its own — you time the jumps. Leap over spikes, hop onto walls, skim hazards for near-miss bonuses, hit cyan boost pads, and bank coins for a magnet every 15 pickups.',
    controls: ['Tap / click — jump (tap again mid-air to double jump)', 'Space or \u2191 — jump'],
    tips: ['Skim spikes close for near-miss bonus points.', 'Hit cyan pads for a speed boost.', 'Every 15 coins unlocks a coin magnet.'],
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0326"/><stop offset=".7" stop-color="#3a0d73"/><stop offset="1" stop-color="#6a1280"/></linearGradient><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe066"/><stop offset="1" stop-color="#ff4fd8"/></linearGradient><filter id="gl"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><rect width="400" height="300" fill="url(#c)"/><path d="M110 210a90 90 0 0 1 180 0z" fill="url(#s)"/><g fill="#3a0d73"><rect x="105" y="150" width="190" height="4"/><rect x="105" y="168" width="190" height="6"/><rect x="105" y="188" width="190" height="8"/></g><g fill="#2d0f63"><rect x="0" y="150" width="40" height="60"/><rect x="44" y="120" width="30" height="90"/><rect x="300" y="130" width="36" height="80"/><rect x="340" y="100" width="60" height="110"/></g><rect y="210" width="400" height="90" fill="#12052e"/><g stroke="#7a5cff" stroke-opacity=".5"><path d="M200 210L0 300M200 210L100 300M200 210L200 300M200 210L300 300M200 210L400 300M0 230H400M0 255H400"/></g><path d="M0 210H400" stroke="#ff4fd8" stroke-width="3"/><g filter="url(#gl)"><path d="M250 210l15-32 15 32zM280 210l15-32 15 32z" fill="#ff4fd8"/><g transform="translate(150 150) rotate(20)"><rect x="-22" y="-22" width="44" height="44" fill="#29f0ff"/><rect x="-15" y="-15" width="30" height="30" fill="#0b0326"/><rect x="-10" y="-7" width="7" height="9" fill="#29f0ff"/><rect x="4" y="-7" width="7" height="9" fill="#29f0ff"/></g><ellipse cx="220" cy="110" rx="8" ry="11" fill="#ffd43b"/><ellipse cx="255" cy="100" rx="8" ry="11" fill="#ffd43b"/><ellipse cx="290" cy="110" rx="8" ry="11" fill="#ffd43b"/></g><g fill="#29f0ff" opacity=".35"><rect x="96" y="160" width="30" height="30"/><rect x="70" y="170" width="22" height="22"/></g></svg>`
  },
  {
    slug: 'brick-blitz', title: 'Brick Blitz', cat: 'Arcade', badge: 'Popular', w: 480, h: 700,
    tagline: 'Smash bricks, fire lasers, chain combos.',
    desc: 'Brick Blitz is a modern take on the classic brick breaker. Bounce the ball off your paddle to smash glowing bricks across unique layouts. Catch power-ups for a wider paddle, multi-ball, laser barrage, sticky paddle or an extra life — and chain breaks fast for combo multipliers.',
    controls: ['Drag / move mouse — steer paddle', '\u2190 \u2192 or A D — steer paddle', 'Tap / Space — launch ball'],
    tips: ['Hit the ball with the paddle edge to angle it.', 'Laser (L) and sticky (S) power-ups change the pace.', 'Keep breaking without letting the ball drop to build combo.'],
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#120a33"/><stop offset="1" stop-color="#3a1680"/></linearGradient><filter id="g2"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><rect width="400" height="300" fill="url(#d)"/><g><g fill="#ff4d6d"><rect x="28" y="40" width="62" height="22" rx="5"/><rect x="98" y="40" width="62" height="22" rx="5"/><rect x="168" y="40" width="62" height="22" rx="5"/><rect x="238" y="40" width="62" height="22" rx="5"/><rect x="308" y="40" width="62" height="22" rx="5"/></g><g fill="#ff9f1a"><rect x="28" y="68" width="62" height="22" rx="5"/><rect x="98" y="68" width="62" height="22" rx="5"/><rect x="238" y="68" width="62" height="22" rx="5"/><rect x="308" y="68" width="62" height="22" rx="5"/></g><g fill="#ffd43b"><rect x="28" y="96" width="62" height="22" rx="5"/><rect x="168" y="96" width="62" height="22" rx="5"/><rect x="308" y="96" width="62" height="22" rx="5"/></g><g fill="#51cf66"><rect x="98" y="124" width="62" height="22" rx="5"/><rect x="238" y="124" width="62" height="22" rx="5"/></g></g><g fill="#fff" opacity=".9"><rect x="180" y="72" width="8" height="8"/><rect x="196" y="84" width="6" height="6"/><rect x="170" y="90" width="5" height="5"/></g><g filter="url(#g2)"><circle cx="215" cy="190" r="11" fill="#fff6c2"/><rect x="150" y="255" width="120" height="16" rx="8" fill="#5ee0ff"/><rect x="60" y="200" width="40" height="22" rx="11" fill="#22c3e6"/></g><text x="80" y="216" font-family="Fredoka,Arial" font-weight="800" font-size="15" fill="#fff" text-anchor="middle">M</text><g fill="#ffd43b" opacity=".35"><circle cx="205" cy="205" r="8"/><circle cx="197" cy="218" r="6"/><circle cx="190" cy="230" r="4"/></g></svg>`
  },
  {
    slug: 'snake-rush', title: 'Snake Rush', cat: 'Arcade', badge: '', w: 440, h: 440,
    tagline: 'Eat apples, blueberries and stars — grow without crashing.',
    desc: 'Snake Rush is the classic snake game rebuilt with smooth movement on a bigger board. Eat apples to grow, blueberries for score without length, and golden stars every five apples before they vanish. Hit length milestones at 10, 20 and 30 for a power moment — and don\u2019t bite your tail.',
    controls: ['Swipe — turn', 'Arrow keys / WASD — turn'],
    tips: ['Blueberries score without growing — use them to stay nimble.', 'Golden stars vanish fast — path to them early.', 'Length milestones at 10 / 20 / 30 give a power moment.'],
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="ck" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#234536"/><rect width="20" height="20" fill="#1e3a2f"/><rect x="20" y="20" width="20" height="20" fill="#1e3a2f"/></pattern></defs><rect width="400" height="300" fill="url(#ck)"/><path d="M60 230 H180 V130 H300" fill="none" stroke="#2f9e44" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/><path d="M60 230 H180 V130 H300" fill="none" stroke="#51cf66" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/><circle cx="305" cy="130" r="22" fill="#69db7c"/><circle cx="312" cy="120" r="7" fill="#fff"/><circle cx="312" cy="140" r="7" fill="#fff"/><circle cx="315" cy="120" r="3.5" fill="#111"/><circle cx="315" cy="140" r="3.5" fill="#111"/><path d="M327 130h14m0 0l6-6m-6 6l6 6" stroke="#ff4d6d" stroke-width="3" fill="none"/><circle cx="355" cy="200" r="16" fill="#ff4d6d"/><circle cx="349" cy="194" r="5" fill="#fff" opacity=".6"/><ellipse cx="362" cy="183" rx="8" ry="4" transform="rotate(-35 362 183)" fill="#51cf66"/><path d="M90 70l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="#ffd43b"/></svg>`
  },
  {
    slug: 'color-rush', title: 'Color Rush', cat: 'Puzzle', badge: 'New', w: 400, h: 700,
    tagline: 'Tap the ink color, not the word. Three lives. No mercy.',
    desc: 'Color Rush is a quick reaction and brain-training game. A color word appears in a different ink color — tap the button that matches the ink, not what the word says. You get three lives; wrong taps and timeouts cost one. Streak every 8 restores a life. New colors unlock as you score, and sometimes the rule flips.',
    controls: ['Tap — pick a color', 'Keys 1 2 3 4 — pick a color'],
    tips: ['Focus on the color, blur the letters.', 'Watch the orange banner — it means the rule flipped.', 'Streaks restore lives — protect your run.'],
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1440"/><stop offset="1" stop-color="#3b2580"/></linearGradient></defs><rect width="400" height="300" fill="url(#e)"/><rect x="60" y="30" width="280" height="100" rx="22" fill="#fff"/><text x="200" y="100" font-family="Fredoka,Arial" font-weight="800" font-size="58" fill="#4f8bff" text-anchor="middle">RED</text><rect x="90" y="112" width="220" height="8" rx="4" fill="#40c057"/><g><rect x="70" y="150" width="125" height="62" rx="18" fill="#ff4d6d"/><rect x="205" y="150" width="125" height="62" rx="18" fill="#4f8bff" stroke="#fff" stroke-width="5"/><rect x="70" y="222" width="125" height="62" rx="18" fill="#40c057"/><rect x="205" y="222" width="125" height="62" rx="18" fill="#ffd43b"/></g><g fill="#fff" opacity=".25"><rect x="82" y="157" width="100" height="14" rx="7"/><rect x="217" y="157" width="100" height="14" rx="7"/><rect x="82" y="229" width="100" height="14" rx="7"/><rect x="217" y="229" width="100" height="14" rx="7"/></g><path d="M300 200 l14 28 l6 -12 l14 -2z" fill="#fff" stroke="#222" stroke-width="2"/></svg>`
  },
  {
    slug: 'stack-tower', title: 'Stack Tower', cat: 'Casual', badge: 'Hot', w: 400, h: 700,
    tagline: 'Drop blocks with perfect timing — ghost guide included.',
    desc: 'Stack Tower is a simple, addictive timing game. Blocks slide in from the sides — tap to drop each one onto the tower. A ghost preview shows where you\u2019ll land. Perfect stacks keep width; overhang gets sliced off. Every 10 floors grants bonus width, and tall towers start to sway.',
    controls: ['Tap / click — drop block', 'Space — drop block'],
    tips: ['Use the ghost to line up the landing edge.', 'Three perfect drops in a row widen your block.', 'Floor milestones every 10 restore some width.'],
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1a5e"/><stop offset="1" stop-color="#e0559b"/></linearGradient></defs><rect width="400" height="300" fill="url(#f)"/><g fill="#fff" opacity=".1"><circle cx="60" cy="60" r="40"/><circle cx="340" cy="120" r="55"/></g><g id="blk"></g><g><path d="M130 270h140v30H130z" fill="hsl(200,75%,52%)"/><path d="M130 270l14-14h140l-14 14z" fill="hsl(200,75%,68%)"/><path d="M270 270l14-14v30l-14 14z" fill="hsl(200,75%,40%)"/><path d="M130 240h140v30H130z" fill="hsl(230,75%,52%)"/><path d="M130 240l14-14h140l-14 14z" fill="hsl(230,75%,68%)"/><path d="M270 240l14-14v30l-14 14z" fill="hsl(230,75%,40%)"/><path d="M140 210h125v30H140z" fill="hsl(260,75%,52%)"/><path d="M140 210l14-14h125l-14 14z" fill="hsl(260,75%,68%)"/><path d="M265 210l14-14v30l-14 14z" fill="hsl(260,75%,40%)"/><path d="M140 180h110v30H140z" fill="hsl(290,75%,52%)"/><path d="M140 180l14-14h110l-14 14z" fill="hsl(290,75%,68%)"/><path d="M250 180l14-14v30l-14 14z" fill="hsl(290,75%,40%)"/><path d="M170 120h110v30H170z" fill="hsl(320,75%,52%)"/><path d="M170 120l14-14h110l-14 14z" fill="hsl(320,75%,68%)"/><path d="M280 120l14-14v30l-14 14z" fill="hsl(320,75%,40%)"/></g><g transform="translate(300 170) rotate(25)"><path d="M0 0h22v30H0z" fill="hsl(290,75%,52%)"/></g><path d="M200 80v20m-8-8l8 8 8-8" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><text x="200" y="60" font-family="Fredoka,Arial" font-weight="800" font-size="36" fill="#fff" text-anchor="middle">12</text></svg>`
  },
  {
    slug: 'block-pop', title: 'Block Pop', cat: 'Puzzle', badge: 'New', w: 440, h: 660,
    tagline: 'Drag blocks onto the board, clear lines, chain combos.',
    desc: 'Block Pop is a relaxing block puzzle game. Drag three pieces at a time onto an 8×8 board. Fill a whole row or column and it pops. Clear several lines at once for big bonuses, keep clearing on every move for a combo streak, and wipe the whole board for a huge reward. There’s no timer, so take your time. The run ends when none of your pieces fit.',
    controls: ['Drag — move a block onto the board', 'Release — drop it'],
    tips: ['Keep the middle open; big 3×3 squares need room.', 'Plan where all three pieces will go before placing the first.', 'Clearing on back-to-back moves builds a combo multiplier.']
  },
  {
    slug: 'sudoku', title: 'Sudoku', cat: 'Puzzle', badge: 'New', w: 450, h: 640,
    tagline: 'Classic 9×9 number puzzles: Easy, Medium and Hard back to back.',
    desc: 'Play free Sudoku online, with a fresh puzzle every time. Each grid is generated with exactly one solution. Fill every row, column and 3×3 box with the numbers 1 to 9. Use pencil mode for notes, watch the remaining-count under each number, and solve Easy, Medium and Hard in a row. Fast, clean solves earn the biggest scores; three mistakes end the run.',
    controls: ['Tap — select a cell', 'Tap a number — fill it in', '1–9 keys — fill in', 'Arrow keys — move', 'F — toggle pencil notes'],
    tips: ['Start with rows, columns or boxes that are almost full.', 'Use pencil notes when a cell has only two candidates.', 'The counter under each number shows how many are left to place.']
  },
  {
    slug: 'mine-hunt', title: 'Mine Hunt', cat: 'Puzzle', badge: 'New', w: 440, h: 620,
    tagline: 'Dig safely, flag the mines, clear the field. Classic logic, fresh look.',
    desc: 'Mine Hunt is a free minesweeper-style logic game. Dig squares on a grassy field; each number tells you how many mines touch that square. Flag the mines with a long-press or Flag mode, and tap a satisfied number to open all its neighbours at once. Your first dig is always safe. Clear the field to move to the next round, and each round adds more mines.',
    controls: ['Tap — dig a square', 'Long-press — plant a flag', 'Arrow keys + Space — dig', 'F — flag'],
    tips: ['Your first tap is always safe and usually opens an area.', 'A “1” touching only one hidden square means that square is a mine.', 'Tap a number with all its flags placed to clear around it fast.']
  },
  {
    slug: 'memory-flip', title: 'Memory Flip', cat: 'Casual', badge: 'New', w: 420, h: 640,
    tagline: 'Peek, remember, match every pair before the clock runs out.',
    desc: 'Memory Flip is a quick memory card-matching game for all ages. Every level starts with a short peek at the cards before they flip face down. Then turn two at a time to find matching pairs. Back-to-back matches build a streak that earns bonus points and extra seconds. The grid grows from 12 to 36 cards as you go.',
    controls: ['Tap — flip a card'],
    tips: ['Use the peek to memorize a few pairs, not all of them.', 'Work through the grid row by row.', 'Streaks add time, so chase them early in a level.']
  },
  {
    slug: 'orbit-blaster', title: 'Orbit Blaster', cat: 'Action', badge: 'New', w: 440, h: 700,
    tagline: 'Auto-fire space shooter: dodge, power up, beat the boss waves.',
    desc: 'Orbit Blaster is a fast arcade space shooter that fits one hand. Your ship fires on its own, so you just steer. Blast asteroids, zig-zagging drones and gunships, grab power-ups for spread shot, shields and extra lives, and face a boss mothership every fifth wave. Each wave is faster and busier than the last.',
    controls: ['Drag — steer the ship', '← → or A D — steer'],
    tips: ['Stay low and move in short drags; you dodge better with room above.', 'Gunships drop power-ups most often, so take them out first.', 'Save the shield for boss waves.']
  },
  {
    slug: 'solitaire', title: 'Solitaire', cat: 'Classic', badge: 'New', w: 490, h: 760,
    tagline: 'Classic Klondike solitaire: tap to auto-move, drag to stack, auto-finish.',
    desc: 'Play classic Klondike Solitaire free in your browser. Build the four foundations up from Ace to King by suit, and stack the seven tableau columns down in alternating colors. Tap any card to send it to the best spot automatically, or drag it yourself. Draw one card at a time from the stock, and when every card is face up the game finishes itself. Fewer moves and a faster finish mean a bigger score.',
    controls: ['Tap a card — auto-move it', 'Drag — move a card or stack', 'Tap the deck — draw a card'],
    tips: ['Turn over face-down tableau cards whenever you can.', 'Only move a King into an empty column when it frees up hidden cards.', 'Don’t rush cards to the foundation if you still need them to build columns.']
  },
  {
    slug: 'four-in-a-row', title: 'Four in a Row', cat: 'Classic', badge: 'New', w: 490, h: 620,
    tagline: 'Connect four discs before the AI does, and it gets smarter every round.',
    desc: 'Four in a Row is the classic connect-four strategy game against a computer opponent. Drop red discs into the grid and line up four across, down or diagonally before the AI lines up its yellow discs. Every win moves you to a tougher round where the AI thinks more moves ahead. How many rounds can you win in a row?',
    controls: ['Tap a column — drop a disc', '← → then Space — drop a disc', '1–7 keys — drop in that column'],
    tips: ['Grab the middle column early; it is part of the most lines.', 'Watch for the AI setting up two threats at once.', 'Build threats on rows the AI will be forced to fill under you.']
  },
  {
    slug: 'daily-word', title: 'Daily Word', cat: 'Puzzle', badge: 'New', w: 420, h: 700,
    tagline: 'Guess the hidden 5-letter word in six tries. New word every day.',
    desc: 'Daily Word is a free word-guessing puzzle. You get six tries to find a hidden five-letter word. After each guess the tiles change color: green means the letter is in the right spot, gold means it is in the word but somewhere else. Everyone gets the same word each day, and once you solve it you can keep going with unlimited bonus words to build your score.',
    controls: ['Type or tap letters — fill in a guess', 'Enter — submit', 'Backspace — delete a letter'],
    tips: ['Start with a word that uses common letters like E, A, R, T and S.', 'Gold letters are in the word, so move them to a new spot next guess.', 'Use gray letters on the keyboard to rule words out quickly.']
  },
  {
    slug: 'tile-match', title: 'Tile Match', cat: 'Puzzle', badge: 'New', w: 420, h: 720,
    tagline: 'Tap tiles, match three of a kind, clear the stacked board.',
    desc: 'Tile Match is a relaxing triple-matching puzzle with stacked tiles. Tap an uncovered tile to drop it into the tray at the bottom; three matching tiles in the tray clear away. Plan ahead, because if the seven-slot tray fills up the game ends. Each level adds more layers and more tile types, and Undo and Shuffle boosters help you out of tight spots.',
    controls: ['Tap a tile — move it to the tray', 'Undo / Shuffle buttons — boosters'],
    tips: ['Only take a tile when you can see where its two partners are.', 'Clear tiles that are covering many others first.', 'Save Shuffle for when the top layer has no pairs left.']
  },
  {
    slug: 'bubble-pop', title: 'Bubble Pop', cat: 'Arcade', badge: 'Hot', w: 440, h: 720,
    tagline: 'Aim, bounce and pop bubbles in groups of three or more.',
    desc: 'Bubble Pop is a classic-style bubble shooter. Aim with your finger or mouse and release to fire. Hit a group of three or more bubbles of the same color to pop them, and any bubbles left hanging fall for bonus points. Bank shots off the walls to reach tricky spots. Miss too often and a new row pushes down; clear the whole board for a big bonus.',
    controls: ['Drag / move — aim', 'Release / click — shoot', '← → then Space — aim and shoot', 'Tap the next bubble — swap colors'],
    tips: ['Aim for bubbles that hold up big clusters to drop them all at once.', 'Bounce shots off the side walls to reach gaps.', 'Swap to the next bubble when the current color has no good spot.']
  },
  {
    slug: 'water-sort', title: 'Water Sort', cat: 'Puzzle', badge: 'New', w: 420, h: 700,
    tagline: 'Pour colored water between tubes until every color is sorted.',
    desc: 'Water Sort is a calm color-sorting puzzle. Tap a tube, then tap another to pour. You can only pour onto the same color or into an empty tube, and each tube holds four layers. Sort every color into its own tube to finish the level. Levels add more colors as you go, and Undo gets you out of a dead end.',
    controls: ['Tap a tube — pick it up', 'Tap another tube — pour', 'Undo / Restart buttons'],
    tips: ['Keep at least one tube empty for as long as you can.', 'Finish one color at a time rather than spreading them out.', 'If you get stuck, undo a few moves instead of restarting.']
  }
];
