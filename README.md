# Velvet Afterhours

Vesper Bay is a browser-based 3D village sandbox. The original Ren’Py visual novel remains available from the website.

## Play

Open [the GitHub Pages site](https://ksfpx2.github.io/velvet-afterhours/) and select **Play in browser**.

Use WASD or the arrow keys to walk, click the ground to move, or select a destination on the map. Press E near a person or location to interact. The map shows villagers in pink. Click a pink dot to walk toward them.

Plant, water and harvest crops, fish at the dock, buy seeds, sell fish and craft a fishing rod. Conversations raise relationship levels. Time advances through five slots as you perform activities. Progress saves in browser storage.

## Project layout

- `site/village/` contains the 3D sandbox and its bundled browser code.
- `site/game/` contains the original compiled Ren’Py game.
- `renpy/` contains the editable Ren’Py project.
- `.github/workflows/pages.yml` publishes `site/` to GitHub Pages.

## Develop

Run `node serve.cjs` to serve the site at http://127.0.0.1:8080. Local execution is optional for players.

To rebuild the 3D bundle, run `npm install` and `npm run build` inside `site/village/`. The checked-in bundle lets GitHub Pages serve the game without a build step. Asset credits are in `site/village/ASSETS.md`.

The sandbox uses WebGL and requires a modern browser. The original Ren’Py game was built with Ren’Py 8.6.2 and matching Web Platform Support.
