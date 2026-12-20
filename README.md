# Velvet Afterhours

A cinematic browser game for adults. Explore a private club through conversations, activities, animated character portraits and changing scenes.

The story now includes 54 scenes, interactive wardrobe choices in Mara’s suite, and a Lust meter. Flirtatious choices earn points once per choice and unlock optional invitations. You can always decline a scene. Complete outfit changes take place behind a privacy curtain.

## Play

Open [Velvet Afterhours](https://ksfpx2.github.io/velvet-afterhours/). Select **Explore the club** and confirm the adult content notice. You have 12 turns from 18:00 to midnight. Use **Map** to visit Vera, Mara and Iris. Conversations and activities build Trust and Lust. Invitations unlock at 2 Trust and 1 Lust. The journal tracks your relationships.

Choose **Story mode** for the separate 54-scene visual novel. Use **Next** or Space to advance and select a response when choices appear. Club exploration and story mode have separate autosaves.

The game supports browser saves, scene gallery unlocks, optional ambient sound and motion settings. Use the brand button to return to the title. All characters are fictional adults. The story includes consensual BDSM themes and suggestive romance, with intimate scenes fading to black.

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

Run the club engine tests with `node --test site/velvet/club.test.mjs`.

Artwork credits and licenses are in [site/velvet/CREDITS.md](site/velvet/CREDITS.md).
