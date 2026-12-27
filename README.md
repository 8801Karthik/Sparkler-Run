# Sparkler Run

A 3D Diwali running game for the web. Run down a festive street with a lit kākarapuvvotthi (sparkler), light the crackers you choose, and score as much as you can before it burns out.

## Overview and objectives
- Capture the feel of lighting crackers on a neighbourhood street during Diwali.
- Combine a three-lane runner with a timing and choice challenge.
- Use the Telugu names players grew up with.
- Run in a browser on phone or computer with no installation.

## Festival theme and concept
Diwali is the festival of lights. The street is dressed with diyas, strings of flowers, lit windows and a moon. People wait beside their crackers, and you light each one with your sparkler and watch it go off. The sparkler is both your tool and your timer.

## Features and gameplay
**Controls**

| Action | Keyboard | Touch or mouse |
|---|---|---|
| Change lane | Left / Right arrows, or A / D | Swipe left or right |
| Jump | Up arrow or Space | Swipe up |

**Rules**
- Run into a cracker to light it. Change lane or jump to skip it.
- The runner waits while the cracker catches and burns, and the camera swings round to show it. The sparkler keeps burning during the wait.
- Crashing into a wooden barrier ends the run.
- The run also ends when the sparkler burns out. A cracker already lit still counts.
- Every run starts with a Chichubuddi.

**Crackers (at upgrade level 0)**

| Cracker | Type | Catches in | Burns for | Points |
|---|---|---|---|---|
| Chichubuddi | Flowerpot | 2 s | 3.5 s | 60 |
| Seema tapakayalu | String crackers | 1 s | 2 s | 30 |
| Bhuchakram | Ground spinner | 2 s | 4 s | 75 |
| Taraajuvva | Rocket | 3 s | 1.5 s | 80 |
| Lakshmi bombu | Bomb | 4 s | 0.8 s | 100 |
| Aakasa puvvulu | Sky shot | 5 s | 4 s | 190 |

Taraajuvva and Lakshmi bombu appear further along the street, and Aakasa puvvulu later still.

**Coins and shop**
- You earn 1 coin for every 10 points.
- The sparkler starts at 40 s. Each upgrade adds 6 s and costs 40 × the next level.
- Each cracker upgrade adds 25% of its base points and costs 25 × the next level.
- Every item has 5 levels. Coins, upgrades and best score are saved in the browser.

## Technology stack and tools
- HTML5 and CSS3 for the page and menus
- JavaScript (no build step)
- [Three.js r128](https://threejs.org/) for 3D graphics (WebGL)
- Web Audio API for generated sound effects
- localStorage for saved progress
- Playwright for browser checks and screenshots
- Claude (AI assistant by Anthropic) for writing the code and documentation

## Architecture and project structure
```
sparkler-run/
├── index.html      Page layout; loads Three.js, style.css and game.js
├── style.css       Menus, shop, result card and on-screen text
├── game.js         All game logic
├── screenshots/    Images used in this README
├── README.md
└── LICENSE
```
Parts of `game.js`:

| Part | What it does |
|---|---|
| Data and saving | Cracker table `K`, coins and upgrades |
| Screens | `home`, `shop`, `result` |
| Scene | Street, houses and characters built from shapes |
| Crackers | `make` builds models, `add` places them, `fire` animates them |
| Input | Keyboard and swipe handling |
| Game loop | `frame` updates movement, collisions, particles and camera, then draws |

Flow: start screen → run → result card → run again or shop.

## Installation and running
1. Download and unzip the project. Keep the files together.
2. Open `index.html` in a recent browser with WebGL (Chrome, Edge, Firefox or Safari).
3. Stay connected to the internet so Three.js can load.

Optional local server, if you have Python:
```
python -m http.server 8000
```
Then open http://localhost:8000.

## Screenshots
![Start screen](screenshots/1-start.png)
![Shop](screenshots/2-shop.png)
![Running](screenshots/3-running.png)
![Lighting a Chichubuddi](screenshots/4-chichubuddi.png)
![Result card](screenshots/5-result.png)

## Credits and references
- **Three.js r128**, © 2010–2021 three.js authors, [MIT License](https://github.com/mrdoob/three.js/blob/r128/LICENSE), loaded from [cdnjs](https://cdnjs.com/libraries/three.js/r128).
- **Art and sound:** no external images, models or audio files. Everything is generated in code.
- **Fonts:** Georgia or the system serif font.
- **Inspiration:** the lane-running style of Subway Surfers. No code or assets from it are used, and this project is not affiliated with it.

## Safety
This is a game. With real crackers, follow local rules, keep a safe distance and have an adult supervise children.

## License
Released under the MIT License. See [LICENSE](LICENSE).
