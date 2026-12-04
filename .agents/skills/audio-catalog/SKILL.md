---
name: audio-catalog
description: Find, license-check, download, credit, and place music or sound effects from the laboratory's audio catalogs in local HyperFrames videos. Use when sourcing or placing catalog audio; not for composing or generating audio without explicit user confirmation.
---

# Audio catalog workflow

Read the project index [`AUDIO_CATALOG.md`](../../../AUDIO_CATALOG.md) first. Use its links to discover a track or effect that fits the requested scene. These catalogs are indexes, not a blanket grant for every linked asset.

## Boundaries

- Do not use HyperFrames/HeyGen APIs, hosted catalog services, or HyperFrames accounts. Use public source pages, local files, and local project editing/rendering only.
- Do not call local TTS/audio-generation tools or the OpenRouter `text_to_speech` MCP tool until the user explicitly confirms the specific generation. Present the text or prompt, language, chosen model/provider, and intended use before asking. If no confirmation arrives, do not generate.
- Do not use OpenRouter or another paid/provider API for catalog search or downloads. Catalog files come from their original public source pages.
- Do not download or mount an asset until its individual license and source page are identified. When the license is unclear, choose another asset or ask.

## Find and clear an asset

1. Decide whether the scene needs music, a one-shot effect, ambience, or silence. Prefer a small number of cues tied to visible actions.
2. Search the appropriate source from `AUDIO_CATALOG.md`. Use Free-Game-Dev-Assets and Muses as discovery indexes; follow their entry to the original creator's asset page.
3. Prefer CC0. For CC BY, capture the creator's exact required attribution and include it with the video credits or release description. Do not use BY-NC or Sampling+ for commercial, promotional, or monetized video unless the rights holder explicitly grants that use. Check restrictions beyond attribution, including platform limits and redistribution limits.
4. Download only the selected track/effect from its original source into `assets/audio/`. Do not mirror entire packs or leave a remote URL in the composition. Keep an original copy if a local format conversion or edit is needed.
5. Add an entry to `assets/audio/credits.json` with `file`, `title`, `creator`, `source_url`, `license`, `license_url`, `downloaded_on`, `changes`, and `attribution`. For generated audio, include `provider`, `model`, and `user_confirmation`.

## Place the audio

Use the local file path in the composition and follow the existing audio element pattern:

```html
<audio id="effect-search-result" class="clip"
  data-start="8.4" data-duration="0.75" data-track-index="12"
  data-volume="0.22" src="assets/audio/search-result.ogg"></audio>
```

Set timing to the visible action, use a stable unique `id`, keep effects on an effects lane, and mix under any voiceover or music. Use an `<audio>` element for music, voiceover, and detached effects; never call media `play()` or `pause()` in timeline code. Keep provenance in the JSON ledger even when the asset is CC0.

For the full composition and audio contract, follow the repository `AGENTS.md` and the installed HyperFrames composition skill without invoking hosted HyperFrames services.
