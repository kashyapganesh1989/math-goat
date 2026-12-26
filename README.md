# Math GOAT

An adaptive math adventure from kindergarten to college. Answer questions, climb the mountain, beat the yeti, collect mountain friends.

## Play on this computer

Double-click **Start Math GOAT.cmd** (needs [Node.js](https://nodejs.org) 22.13 or newer). It opens http://localhost:8080 with logins and saved history. Everything is kept in `data/mathgoat.db`; copy that file to back it up.

You can also double-click `public/index.html` to play without logins. Progress then stays in that browser.

## Put it on the internet

This uses Cloudflare, whose free plan covers a game this size (100,000 saves and page requests a day). In a terminal in this folder:

1. `npx wrangler@4 login` opens Cloudflare in the browser. Sign up or log in, and allow access.
2. `npm run deploy` uploads the game to https://math-goat.math-goat.workers.dev.

Send that address to anyone. Run `npm run deploy` again after any change; saved players are kept. Logins made on this computer stay on this computer: the online game starts with its own empty database.

### The admin page

`/admin` shows how many people play, posts a message to everyone, opens or closes sign-ups, makes a new secret code for someone locked out, and deletes logins. It never shows children's answers. It stays off until you set its password (16 characters or more), typed into the terminal and stored by Cloudflare:

`npx wrangler@4 secret put ADMIN_KEY`

Running that again changes the password and logs every admin out.

### Upgrades and backups

- **Upgrade:** change the files, run `npm test`, then `npm run deploy`. Only someone logged in to your Cloudflare account can do this, so turn on two-factor login there.
- **Undo a bad upgrade:** `npx wrangler@4 rollback`.
- **Backup:** `npx wrangler@4 d1 export math-goat --remote --output backup.sql`. It holds login names and progress, so keep it private.

**Before sharing widely:** children's privacy laws (COPPA in the US, GDPR-K in Europe) may apply to a public site used by children under 13. The game asks for no email, real name, age or photo, and any account can be deleted from its Account page, but get advice before opening it to the public.

## How it works

- **Finding a path:** new players pick a stage (Kindergarten, Elementary, Middle, High school, College or Not sure), then 6 quick questions fine-tune it. After that only answers move the level. A new start can be picked on the Progress page. Questions for the youngest are read aloud.
- **Getting harder:** right answers fill the climb bar. At 100% a boss appears: 3 right before 2 wrong unlocks the next world. Four bosses take turns, each with its own kind of question: riddles, typed answers only, careful step-by-step work, and ideas from earlier worlds.
- **3D mountain:** a winding trail with stairs, rope bridges, stepping stones and tunnels, a different landscape, season and weather in every world. Computers without a graphics chip get flat scenery instead (add `?flat` to the address to see it).
- **Monsters:** each of the 14 worlds has its own animated monster. Every right answer throws a star at it; three to five hits beat it and add it to the monster book.
- **Climbers:** play as a goat in 6 colors, one of 10 other animals, or any friend you have raised.
- **After a mistake:** the explanation, then an easier question from the same family of ideas (two if they miss again, with a free hint). Once one goes well, the missed idea comes back with a comeback bonus. Too many slips at one level moves the player down a level.
- **Thinking, not memorizing:** about three in four regular questions are brain teasers. Change `TRICKY` in `public/js/engine.js`.
- **Rewards:** only right answers earn points. There are golden questions (double points), a treasure chest every 10 right answers, 24 mountain friends, 3 daily quests, 23 trophies, outfits and 6 themes. Friends hatch from eggs and grow while they climb along. Every 10 questions win a ticket for a 1-minute mini-game, points can build a camp, and a short story runs through the 14 worlds. Nothing costs money and nothing is lost by taking a day off.
- **Logins:** one login holds up to 30 players, each with their own points and history (last 100 answers, daily totals for 400 days). The password is scrambled in the browser before it is sent, and again before it is stored. A secret code replaces a forgotten password. Eight wrong guesses mean a five-minute wait.
- **Friend challenge:** a link that gives a friend the same 5 questions. It holds only the question numbers and the score, no names.

## Files

| File | What it does |
| --- | --- |
| `public/js/little.js` | Kindergarten to 2nd grade |
| `public/js/questions.js`, `puzzles.js` | Classic skills and brain teasers. Add more with `add(level, id, name, make)` |
| `public/js/engine.js` | Choosing questions, scoring, moving up and down |
| `public/js/rewards.js` | Chests, friends, quests, trophies, history |
| `public/js/extras.js`, `games.js` | Bosses, mini-games, camp and story: rules and words, then screens |
| `public/js/trek.js` | The 3D mountain: trail, worlds, weather, camera |
| `public/js/cast.js` | The 3D characters |
| `public/js/vendor/three.js` | The three.js 3D library (MIT license) |
| `public/img/` | Pictures of the 3D worlds, for the map and themes |
| `public/js/monsters.js` | The 14 world monsters |
| `public/js/app.js` | Main screens and game flow |
| `public/js/cloud.js` | Logging in and saving, also when the connection drops |
| `public/js/art.js`, `visuals.js`, `format.js`, `sound.js` | Drawings, math pictures, notation, sounds |
| `public/admin.html`, `js/admin.js` | The owner's page |
| `public/privacy.html` | What the game saves, for players and parents |
| `server/api.js` | Accounts, saved players, admin rules |
| `server/local.js`, `server/worker.js` | Run it on this computer, or on Cloudflare |

## Checks

`npm test` checks over 200,000 generated questions, plays simulated students and tests the logins.
