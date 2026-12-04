# How to install Motion Lab

This guide sets up the core HyperFrames workflow. Local audio tools are optional and have their own instructions in [AUDIO_WORKFLOW.md](AUDIO_WORKFLOW.md).

## Requirements

- Git
- Node.js 22 or newer
- Corepack (included with supported Node.js distributions)
- A supported desktop browser for previewing compositions

The repository pins pnpm in `package.json`, so Corepack selects the expected package manager version.

## 1. Clone the repository

```powershell
git clone https://github.com/cristianm-developer/motion-lab.git
cd motion-lab
```

## 2. Install JavaScript dependencies

```powershell
corepack pnpm install --frozen-lockfile
```

If Corepack is disabled on your machine, enable it with `corepack enable`, then run the install command again.

## 3. Preview the main composition

```powershell
corepack pnpm run dev
```

Open the local address printed in the terminal. The root composition is `index.html`; its editable scenes are in `compositions/`.

## 4. Check and render

```powershell
corepack pnpm run check
corepack pnpm run render
```

The check command validates the root HyperFrames project. The render command writes the exported video to `renders/`.

## Optional: start the Flair asset generator

The generator depends on Flair's local runtime, which is not vendored here. Follow the clone and build steps in [`assets/library/README.md`](assets/library/README.md) first.

In a second terminal, from the repository root:

```powershell
node .\evals\flair\serve.mjs
```

Open `http://127.0.0.1:4178/evals/flair/`. The generator is local and exports reusable assets for HyperFrames scenes.

Large motion and audio catalogs are linked in [`assets/library/README.md`](assets/library/README.md) instead of being copied into this repository. Clone only the catalog a workflow needs into its listed local folder. The root demo and its HyperFrames preview do not require those optional catalogs.

## Optional: configure OpenRouter speech

Copy `.env.example` to `.env` and add your own API key and permitted speech model IDs. `.env` is ignored by Git. Never commit it or paste a real key into a public issue.

OpenRouter speech generation is optional. Follow the confirmation and usage rules in [AUDIO_WORKFLOW.md](AUDIO_WORKFLOW.md) before generating audio.

## Optional: install local audio tools

The audio workflow requires additional tools, including Python, `uv`, and FFmpeg. Follow the prerequisites and setup steps in [AUDIO_WORKFLOW.md](AUDIO_WORKFLOW.md); do not install these dependencies unless you need local editing, transcription, or alignment.

## Troubleshooting

- Run commands from the repository root so the pinned package manager and project files are found.
- If dependencies look stale, remove `node_modules/` and run `corepack pnpm install --frozen-lockfile` again.
- Keep generated renders, local model caches, credentials, and session data out of Git; the repository `.gitignore` excludes these local files.
