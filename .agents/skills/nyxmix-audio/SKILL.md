---
name: nyxmix-audio
description: Edit, transcribe, clean, mix, and export local voice or sound assets through the lab's NyxMix MCP server and browser studio. Use when changing existing audio or preparing audio for a HyperFrames video.
---

# NyxMix audio workflow

Use NyxMix for hands-on audio work: import a local voice/music/SFX file, inspect its transcript and waveform, make reversible edits, mix, and export. NyxMix is a local audio workbench; HyperFrames remains responsible for video scenes, audiovisual timing, assembly, and final video render.

## Local operation

- Start the local MCP server and UI with `scripts/start-nyxmix.ps1`. It binds only to `127.0.0.1:3950`; open `http://127.0.0.1:3950` to inspect or edit the same session.
- Use NyxMix's MCP tools for session creation/import/edit/transcription/analysis/export. Read `http://127.0.0.1:3950/openapi.json` or `/llms.txt` when a tool's arguments or REST route need discovery.
- The project-local data directory is `.local-data/nyxmix`; it keeps test sessions out of the upstream clone and source assets.
- Keep originals intact. Prefer edits that create versions or new processed assets; inspect the activity/history and export before replacing a video asset.
- Set the language when it is known (ISO 639-1 such as `pt`, `en`, `es`). NyxMix uses faster-whisper word timestamps. Review low-confidence words and phrase boundaries before treating them as exact caption timing.

## Safe audio-to-video handoff

1. Import the chosen existing audio into a clearly named NyxMix session.
2. Transcribe it and use the transcript to time scenes, captions, and emphasis. For a supplied authoritative script that needs phoneme-level alignment, use `whisperx-alignment` instead of relying on ASR wording.
3. If changing pauses, cuts, or speed, retain a source copy and re-transcribe/re-align the final exported audio because its timing has changed.
4. Export the approved voice/music/SFX locally, then place it in the HyperFrames project with the appropriate `data-start` and duration. Use `.agents/skills/media-use/SKILL.md` for composition audio handling and `.agents/skills/hyperframes/SKILL.md` for the video contract.
5. Preserve the transcript JSON alongside the media and state its timing basis (source asset or final export). Do not silently shift cue times after edits.

## Boundaries

- Do not call NyxMix-hosted or HyperFrames-hosted APIs, accounts, catalogs, renderers, or telemetry. Use only the local server.
- Do not synthesize speech/audio by default. A request to make a video does not authorize generation. Before any TTS or AI audio-generation call, present the exact text/brief, language, configured provider/model, and use, then wait for explicit confirmation. OpenRouter is the only configured remote generation route and must use the project's `.env` allowlist when separately confirmed.
- Importing, transcribing, editing, and exporting an already supplied/generated file does not require audio-generation confirmation.
