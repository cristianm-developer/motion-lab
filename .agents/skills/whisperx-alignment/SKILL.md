---
name: whisperx-alignment
description: Align a reviewed or authoritative script to local audio with WhisperX word timestamps. Use for precise voiceover timing, subtitle timing, and checking audio edits.
---

# WhisperX transcription and alignment

Use the vendored `assets/library/whisperx` checkout for local forced alignment. Run it in its Python 3.12 virtual environment on CPU for this workstation; the available GPU has limited VRAM. Alignment models download on first use, then can be reused from the local cache. For unknown wording, prefer the tested NyxMix transcription flow, then align its reviewed text with WhisperX.

## Choose the right operation

- **Unknown or approximate wording:** use `nyxmix-audio` to transcribe locally with faster-whisper and review its text. WhisperX's full CLI ASR path also needs its VAD model; use it only when that model is already available locally.
- **Known generated or approved script:** use the exact final script as the transcript and perform forced alignment. This preserves exact text while estimating word/character times; it does not validate that every supplied word was actually spoken.
- **Audio edited after timing:** align the final exported audio again. Cuts, time stretch, inserted pauses, and speed changes invalidate prior timings after the edit point.
- **Speaker separation:** only add diarization when requested and supported by the installed model/access. It is not required for a single voiceover.

## Local commands

From the repository root, exact-script alignment uses the lab helper, which calls WhisperX's `load_audio`, `load_align_model`, and `align` APIs and writes segment and word-level JSON:

```powershell
$python = '.\assets\library\whisperx\.venv\Scripts\python.exe'
& $python '.\scripts\whisperx-align.py' '.\path\to\voice.wav' --language pt --text 'Exact approved Portuguese voiceover text.'
```

Keep the language matched to the speech. Inspect the output before consuming it; unavailable word timings may be absent for individual words.

## Deliverable and timing contract

- Keep WhisperX's JSON as the canonical word-level timing source. Derive SRT/VTT from that JSON when needed; do not treat sentence-only SRT as word-accurate timing.
- Preserve language, source filename, model, and whether text came from ASR or a supplied script in a small sidecar note or filename convention.
- Verify timestamps are monotonic, within the final audio duration, and that words have positive duration. Manually inspect uncertain alignments and clip boundaries.
- Use transcript timing to shape HyperFrames scenes/captions; the video still owns the final audiovisual timeline and render.

## Boundaries

- Keep processing local. Do not upload audio to hosted transcription, HyperFrames, or any other API.
- No TTS/audio generation here. Existing audio transcription/alignment is permitted; generating speech requires the separate explicit confirmation described by `motion-graphics-orchestrator`.
- Prefer `nyxmix-audio` for editing/mixing; use WhisperX when word timing precision or known-script alignment is the main task.
