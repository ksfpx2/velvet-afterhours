# Velvet Afterhours

A cinematic, browser-based visual novel for adults. Explore a private club through branching conversations, animated character portraits, a frame-animated performer and changing scenes.

The story now includes 54 scenes, interactive wardrobe choices in Mara’s suite, and a Lust meter. Flirtatious choices earn points once per choice and unlock optional invitations. You can always decline a scene. Complete outfit changes take place behind a privacy curtain.

## Play

Open [Velvet Afterhours](https://ksfpx2.github.io/velvet-afterhours/). Select **Begin story** and confirm the adult content notice. Use **Next** or Space to advance, and select a response when choices appear.

The game supports automatic and manual saves in browser storage, scene gallery unlocks, optional ambient sound and motion settings. Use the brand button to return to the title. All characters are fictional adults. The story includes consensual BDSM themes and suggestive romance, with intimate scenes fading to black.

## Project layout

- `site/index.html` opens the cinematic edition.
- `site/velvet/` contains the story, rendering, sound, styles and artwork.
- `site/archive.html` links to the earlier village and Ren’Py builds.
- `site/village/` contains the earlier 3D sandbox.
- `site/game/` and `renpy/` contain the original Ren’Py build and source.
- `.github/workflows/pages.yml` publishes `site/` to GitHub Pages.

The portraits use layered expressions and animated mesh motion. Iris uses frame-based animation. WebGL is optional, with a static portrait fallback on unsupported devices.

## Development

Serve the site with `node serve.cjs` and open http://127.0.0.1:8080. Players can use the published site without installing anything.

Artwork credits and licenses are in [site/velvet/CREDITS.md](site/velvet/CREDITS.md).
