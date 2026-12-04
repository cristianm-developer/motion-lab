# Local voice and audio workflow

This lab uses **NyxMix** as the local MCP audio workbench and **WhisperX** for higher-precision alignment. Both repositories are vendored under `assets/library/`; their upstream licenses and source are kept with them.

## Tool roles

| Need | Tool |
| --- | --- |
| Import, inspect, clean, cut, stretch, mix, or export existing voice/music/SFX | NyxMix MCP + browser studio |
| Fast local speech recognition and word timestamps | NyxMix transcription (faster-whisper) |
| Transcribe with WhisperX or align a known script to speech | WhisperX |
| Place voice/captions/cues in scenes and assemble/render the final video | HyperFrames |

NyxMix listens on `127.0.0.1:3950`. It does not replace the video timeline. The project Codex MCP entry is `nyxmix` at `http://127.0.0.1:3950/mcp`; run `scripts/start-nyxmix.ps1` before using its tools. Sessions are stored under `.local-data/nyxmix`.

## Setup and launch

One-time dependency setup (Node 22+, Python 3.12, uv, and FFmpeg already on PATH):

```powershell
.\scripts\setup-audio-tools.ps1
```

This installs NyxMix's faster-whisper backend with PyAV 15.1.0, and WhisperX with CPU-only PyTorch in its own virtual environment. First model use downloads the selected model from its upstream model host; later runs use the local cache.

Start the server:

```powershell
.\scripts\start-nyxmix.ps1
```

Open `http://127.0.0.1:3950` to review the same sessions controlled over MCP. Keep the listener on loopback.

## Prompt workflow

Describe the result in natural language, for example:

> Transcribe this Portuguese voiceover, give me word-level timings, then use the pauses to pace the scenes. Keep the audio untouched until I review the proposed cuts.

The orchestrator selects NyxMix for ordinary local edits and quick transcription, WhisperX for known-script/precise alignment, then HyperFrames for video timing. For a provided exact script, align that text to the final audio rather than letting ASR silently rewrite it. Re-align against the final export after cutting, time-stretching, or moving pauses.

## Verified local smoke test

NyxMix was launched locally and used through MCP against the existing `.media/audio/voice/vo-01.wav` Portuguese sample. The imported 2.09 s mono WAV produced five words with timestamps and probabilities. The test identified an incompatibility between PyAV 19.0.2 and NyxMix's faster-whisper call; pinning PyAV 15.1.0 fixed the run. The relevant test session is in `.local-data/nyxmix`.

NyxMix's text-based cut removed `buscando` from the timeline, then undo restored the five-word transcript. This verified its reversible MCP edit path without changing the source WAV.

WhisperX was run against the same sample with a supplied Portuguese transcript. The forced alignment produced five timed words over the 2.09 s file, with per-word alignment scores. Its CPU runtime was verified (`torch 2.8.0+cpu`, CUDA disabled, matching `torchaudio 2.8.0+cpu`). `scripts/whisperx-align.py` saves the word timings to JSON. The `punkt_tab` sentence-boundary data is downloaded once by the setup script into `.local-data/nltk`.

WhisperX's full CLI ASR path also depends on its VAD model. The local Silero attempt tried to fetch a GitHub model archive and did not complete in this environment. NyxMix remains the tested prompt-driven ASR path; WhisperX's known-script forced alignment is validated.

The NyxMix upstream test suite assumes POSIX tools such as `sh` and `python3`; its full run did not complete cleanly on this Windows host. The targeted import/transcribe/cut/undo MCP smoke tests passed. I also updated the lockfile's vulnerable transitive `body-parser` package; `npm audit` then reported zero vulnerabilities.

## Limits

- Audio processing/transcription stays local. No HyperFrames hosted account, API, telemetry, catalog, or hosted render is part of this workflow.
- Never generate speech/audio without explicit user confirmation. Before TTS, present the exact text/brief, language, configured provider/model, and intended use; OpenRouter generation must follow the local `.env` model allowlist.
- ASR timing is a useful estimate. Review low-confidence words and verify all times against the final audio duration.
