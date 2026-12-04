#!/usr/bin/env python3
"""Align a supplied transcript to local audio with the lab's WhisperX environment."""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path

# Keep the required sentence-boundary data with the lab's local working data.
repo_root = Path(__file__).resolve().parent.parent
nltk_data = repo_root / ".local-data" / "nltk"
os.environ["NLTK_DATA"] = os.pathsep.join(
    [str(nltk_data), os.environ.get("NLTK_DATA", "")]
).rstrip(os.pathsep)

import whisperx
from whisperx.alignment import DEFAULT_ALIGN_MODELS_HF, DEFAULT_ALIGN_MODELS_TORCH


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("audio", type=Path, help="Local audio file to align")
    parser.add_argument("--text", required=True, help="Exact transcript to align")
    parser.add_argument("--language", required=True, help="ISO language code, e.g. pt, en, es")
    parser.add_argument("--model", help="Optional Hugging Face/torchaudio alignment model")
    parser.add_argument("--device", choices=("cpu", "cuda"), default="cpu")
    parser.add_argument("--output", type=Path, help="Output JSON path; defaults to <audio>.words.json")
    args = parser.parse_args()

    audio_path = args.audio.resolve(strict=True)
    output_path = args.output or audio_path.with_name(f"{audio_path.stem}.words.json")
    audio = whisperx.load_audio(str(audio_path))  # WhisperX returns mono 16 kHz samples.
    duration = len(audio) / 16_000
    alignment_model_name = args.model or DEFAULT_ALIGN_MODELS_TORCH.get(args.language) or DEFAULT_ALIGN_MODELS_HF.get(args.language)
    if not alignment_model_name:
        parser.error(f"No default alignment model for language {args.language}; pass --model.")
    align_model, metadata = whisperx.load_align_model(
        language_code=args.language,
        device=args.device,
        model_name=alignment_model_name,
    )
    result = whisperx.align(
        [{"text": args.text.strip(), "start": 0.0, "end": duration}],
        align_model,
        metadata,
        audio,
        args.device,
    )

    document = {
        "source": str(audio_path),
        "language": args.language,
        "method": "whisperx-forced-alignment",
        "alignment_model": alignment_model_name,
        "duration_seconds": duration,
        "transcript": args.text.strip(),
        "segments": result["segments"],
        "words": result["word_segments"],
    }
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(
        json.dumps(document, ensure_ascii=False, indent=2, default=lambda value: value.item()),
        encoding="utf-8",
    )
    print(json.dumps({"output": str(output_path), "duration_seconds": duration, "word_count": len(result["word_segments"])}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
