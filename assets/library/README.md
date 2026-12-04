# External asset and tool libraries

Large upstream libraries are not copied into this repository. Their Git repositories are listed here and can be cloned locally when a workflow needs them. The locally authored, seekable motion ports remain under `ported-motion-effects/`.

| Local folder | Upstream Git repository | Used for |
| --- | --- | --- |
| `flair/` | [Pixerate/flair](https://github.com/Pixerate/flair) | Flair source and reusable visual effects. The lab's local generator is in `evals/flair/`. |
| `free-gsap-effects/` | [jaydickinson/free-gsap-effects](https://github.com/jaydickinson/free-gsap-effects) | Reference GSAP effects and interface patterns. |
| `icons/lucide/` | [lucide-icons/lucide](https://github.com/lucide-icons/lucide) | Local icon source used by asset workflows. |
| `motion-patterns/` | [rujilabs/motion-patterns](https://github.com/rujilabs/motion-patterns) | Documented CSS, SVG, and JavaScript motion patterns. |
| `nyxmix/` | [Open-Cosmic-Software/nyxmix](https://github.com/Open-Cosmic-Software/nyxmix) | Optional local audio editing and transcription workbench. |
| `opus-motion-library/` | [GovinduSasanka/opus-motion-library](https://github.com/GovinduSasanka/opus-motion-library) | Searchable motion scenes, styles, recipes, and transitions. |
| `whisperx/` | [m-bain/whisperX](https://github.com/m-bain/whisperX) | Optional local speech transcription and forced alignment. |

Clone a library into its matching folder from the repository root. For example:

```powershell
git clone --depth 1 https://github.com/rujilabs/motion-patterns.git assets/library/motion-patterns
```

The local Flair generator imports Flair's built `dist/` modules. Before starting it, clone and build Flair:

```powershell
git clone --depth 1 https://github.com/Pixerate/flair.git assets/library/flair
Push-Location assets/library/flair
corepack pnpm install --frozen-lockfile
corepack pnpm exec tsup
Pop-Location
```

The `minha-pasta-promo-continuo` example has a project-local Opus runtime import. To render that example, clone the same Opus repository at the path it expects:

```powershell
git clone --depth 1 https://github.com/GovinduSasanka/opus-motion-library.git projects/minha-pasta-promo-continuo/assets/library/opus-motion-library
```

The folders are ignored by Git, so local clones do not become part of this repository. Use the upstream license and notices when working with each library. Review [MOTION_ASSET_CATALOG.md](../../MOTION_ASSET_CATALOG.md) for selection, attribution, and seek-safe adaptation guidance.
