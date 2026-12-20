# Velvet Afterhours

A noir romance visual novel prototype with a responsive website and a compiled Ren’Py WebAssembly game.

## Run locally

Install Node.js, open a terminal in this folder and run:

```sh
node serve.cjs
```

Visit http://127.0.0.1:8080. Choose **Play in browser**, confirm the adult-audience notice, then choose **Start story** in the game. The initial game load can take a little time. A modern browser with WebAssembly and WebGL support is required.

## Project layout

- `site/` contains the website and the compiled game in `site/game/`.
- `renpy/game/` contains the editable Ren’Py scripts, interface and scenery.
- `serve.cjs` serves the site locally.
- `.github/workflows/pages.yml` publishes `site/` to GitHub Pages.

## Edit and rebuild

Install the Ren’Py SDK and its matching Web Platform Support package. This prototype was built with Ren’Py 8.6.2. Open the `renpy/` folder as a project in the launcher. Edit `game/script.rpy` for dialogue and choices. Use **Web → Build Web Application** and replace the contents of `site/game/` with the contents of the generated web directory. Keep the website files outside that directory.

The generated web directory must be served over HTTP. Opening `index.html` directly from disk will not run the game. Saves use browser storage and may be cleared when browser site data is removed.

## Publish on GitHub

1. Put the contents of this folder in a GitHub repository on the `main` branch.
2. In repository **Settings → Pages**, select **GitHub Actions** as the source.
3. Run **Publish site to GitHub Pages** from the Actions tab, or push to `main`.

The workflow publishes the compiled site. No deployment has been made from this workspace. Review GitHub’s current content rules before publishing adult material. Pages is public and the age notice is a self-attestation, not identity verification.
