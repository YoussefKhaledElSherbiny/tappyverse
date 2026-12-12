# Putting Tappyverse games on game portals

Portals (CrazyGames, GameDistribution) send players to games and share the ad money with you. Each game is packaged as a standalone zip with the portal's ad SDK already wired in.

```
node tools/package.js          # dist/crazygames/<slug>.zip and dist/gamedistribution/<slug>.zip
node tools/make-portal-art.js  # cover images in every size the portals ask for, in dist/covers/<slug>/
```

Each zip has `index.html` at the root. The game shell (`play.js`) calls the portal SDK for:
- an ad break between games (new deal, new puzzle);
- rewarded ads (extra hints; the Block Puzzle continue). If a portal has no ad to show, the player still gets the reward;
- gameplay start and stop events (CrazyGames).

## Which games to submit first

Portals favour games that people replay. In order:
1. **Solitaire**, **Mahjong Solitaire** and **Spider Solitaire**: huge, evergreen search demand.
2. **Block Puzzle**: strong on mobile, and has a rewarded continue.
3. **Poker Grid** and **Number Crunch**: our own designs, so they don't compete with a hundred near-identical uploads.
4. **Sudoku**, **FreeCell**, **Chess**.

**Daily Word** is English only and is best kept on tappyverse.me.

## CrazyGames

1. In the developer portal, choose **Add game**, then **HTML5**, and upload `dist/crazygames/<slug>.zip`.
2. Use the covers from `dist/covers/<slug>/` (1920×1080, 800×1200, 800×800).
3. Orientation: **both**. All games resize to any screen.
4. Run their QA preview and click **Continue**. This step has to be done by you in your own browser.

## GameDistribution

1. Create the game in the GameDistribution dashboard and copy its **Game ID**.
2. Put the IDs in `tools/portals.json`:
   ```json
   { "gamedistribution": { "solitaire": "<game id>", "mahjong": "<game id>" } }
   ```
3. Run `node tools/package.js` again and upload `dist/gamedistribution/<slug>.zip`.
