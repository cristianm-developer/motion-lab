---
name: motion-graphics-orchestrator
description: Turn a short idea or request into a locally built motion graphic by choosing the lab's visual catalogs, agent-operated asset generators, audio sources, and HyperFrames workflow. Use for creating or substantially editing motion graphics and short animated videos; not for unrelated design or editing tasks.
---

# Motion graphics orchestrator

When the person asks for a motion graphic or animated video, carry the production choices for them. They should be able to describe the subject, goal, or mood in ordinary language; do not make them name tools, catalogs, effects, transitions, codecs, or implementation details. Infer reasonable creative and technical choices from the request and the project. Ask only when a missing choice materially changes the result and cannot be inferred.

## Production flow

Use the local pipeline:

**existing local resources → the best-fit local asset authoring workflow as needed → HyperFrames timeline, scenes, audio, review and render**

Asset authoring tools and HyperFrames have separate jobs. Flair and the specialist generators below create reusable animated assets or standalone clips. HyperFrames places those outputs and other media in scenes, controls timing and transitions between scenes, assembles the video, validates it, and renders the final file when the request is for a complete HyperFrames video. A standalone animation request can be delivered in the chosen tool's export format.

For a new video, read and follow the relevant local skills rather than copying their implementation rules here:

- Start with `.agents/skills/hyperframes/SKILL.md` for the composition contract and work loop.
- Use `.agents/skills/flair-scene-assets/SKILL.md` for original shader, vector, glow, reflection, particle, or other procedural layers.
- Use `.agents/skills/opus-motion-library/SKILL.md`, `.agents/skills/hyperframes-registry/SKILL.md`, `.agents/skills/motion-patterns/SKILL.md`, and `.agents/skills/free-gsap-effects/SKILL.md` to find reusable motions and transition ideas before rebuilding a named effect.
- Use `.agents/skills/media-use/SKILL.md` for media handling and mixing; use `.agents/skills/audio-catalog/SKILL.md` and `AUDIO_CATALOG.md` when sourcing catalog music or sound effects.
- Load the matching agent-operated authoring skill when a request calls for that workflow:
  - `.agents/skills/mografy/SKILL.md` for general Canvas motion graphics authored by Codex as TypeScript scenes, with local preview and export; verify current behavior because the release is pre-1.0.
  - `.agents/skills/dtly/SKILL.md` for After Effects-style editable compositions, vector paths, kinetic typography, charts and layered effects.
  - `.agents/skills/excalimate/SKILL.md` for whiteboard diagrams, sequence reveals and camera moves.
  - `.agents/skills/motion-canvas/SKILL.md` for code-first vector explainers, diagrams and scenes with precise choreography or voice synchronization.
  - `.agents/skills/anicraft/SKILL.md` for evaluating vector cartoons, frame-based drawing and shape morphs through CLI/MCP; upstream is early alpha, so use extra review for deliverables.
- Activate the audio workflow whenever the person asks to transcribe a voiceover, synchronize narration/captions to speech, cut or adapt audio for a video, or use generated speech in a composition. The person can ask in ordinary language and does not need to name these tools or skills.
- For supplied or previously generated voice audio, load `.agents/skills/nyxmix-audio/SKILL.md` to transcribe/edit/mix it through local NyxMix MCP. Use `.agents/skills/whisperx-alignment/SKILL.md` when word-level timing matters or an authoritative script needs forced alignment; its helper is `scripts/whisperx-align.py`. If the final audio changes in duration or pauses, align the final export again.
- Consult `.agents/skills/hyperframes/references/motion.md` when detailed motion grammar or transitions need additional guidance.

Load only the specialist skills that fit the request. Do not make the person choose between these tools.
Codex authors and operates the selected workflow through its project files, CLI, or MCP; use an editor for preview and review, not as a requirement for the person to draw or keyframe the asset.

## Make the creative decisions

From the request, infer the purpose, audience, tone, pace, visual hierarchy, and likely scene structure. Preserve supplied copy and facts. Do not invent product claims, statistics, quotes, or brand elements. When no format is given, use the existing project format; for a new project follow the HyperFrames defaults. Do not add voiceover, captions, or a new aspect ratio unless requested or clearly required by the source.

Route visual work by fit. Choose one specialist generator when the asset benefits from its authoring model; the person can describe the desired result without choosing a tool. Do not run all generators for a single asset.

1. Reuse a matching local asset or existing catalogued motion when it is a good fit.
2. Select the authoring workflow by the visual task: Flair for original procedural shader/vector layers and seekable effects; Mografy for broader Canvas-driven motion scenes authored by Codex; DT.ly for editable layer/keyframe compositions and kinetic graphics; Excalimate for diagram-led whiteboard animation; Motion Canvas for code-authored vector explainers; AniCraft for evaluating vector drawing and frame/shape-tween animation while its upstream project remains early alpha.
3. Create and review the selected output locally, keeping its editable source with the project. Check its actual export format, alpha behavior, dimensions and timing before choosing how to place it; do not assume an export is transparent, vector-seekable or timeline-compatible without verifying it.
4. Use HyperFrames for scene timing, transitions between scenes, footage and image placement, audio placement, final assembly, checks, snapshots, and rendering when the request needs a complete video. Keep its paused, seekable timeline contract for all native HyperFrames content.

Use a small number of purposeful effects. A transition should clarify the change in idea or scene. Do not add effects merely because they exist in a catalog. Prefer local assets and preserve their license and provenance information.

## Audio and confirmation

Determine whether the piece benefits from music, ambience, sound effects, voiceover, or silence. Tie cues to scene changes and visible actions; keep them subordinate to speech and preserve local project audio conventions.

- When a voiceover file already exists, obtain word timing through NyxMix for a quick transcript or WhisperX for exact-script/word alignment; use those timings to structure scenes and captions. If edits change the audio duration or pauses, use the final export as the new timing source. HyperFrames remains the video timeline and render authority.
- After any explicitly approved speech generation, keep the generated audio local, align it to the exact approved text with WhisperX, and use NyxMix for requested cuts/mix cleanup. Then place the finalized audio and its timings in HyperFrames. Do not ask the person to specify this tool sequence.

- For existing catalog audio, read `AUDIO_CATALOG.md`, follow the source to the original creator, verify the individual asset's license, and record attribution/provenance as required by `audio-catalog`. Prefer a clearly suitable, permissively licensed local asset. If the license is unclear, skip that item and choose another.
- Do not generate voice, music, or sound with AI by default. Before any TTS or audio-generation call, propose the exact text or generation brief, language, configured provider/model, and intended use, then wait for the person's explicit confirmation for that generation. Never treat a general request to make a video as confirmation to generate audio.
- If OpenRouter audio generation is explicitly confirmed, use only the locally configured key and speech models allowed by the project's `.env` setup. Do not expose the key, invent model names, or fall back to another provider.
- Do not use HyperFrames accounts, hosted catalog/API/render services, usage events, or telemetry in this lab's workflow. Keep source media, asset generation, project editing, checking, and rendering local.

If audio generation needs confirmation, continue independent visual work where practical and leave a clear audio placeholder or a silent mix as appropriate; do not block the whole project unless the missing audio is essential to the requested piece.

## Work and handoff

Build the requested deliverable, not just a plan, when the person asks to create it. For a new long-form explainer or story, follow the HyperFrames story/spec workflow; otherwise make a sensible storyboard and proceed without asking them to choose tools or restate the prompt. Keep the project editable and keep assets local.

Run the local HyperFrames check after changes. Review snapshots at representative moments, including every scene change and important effect; fix problems before handoff. Show the local preview first when the final render was not explicitly requested. Render the MP4 when requested or after the person approves the preview. Report which assets came from catalogs, which were generated with Flair, any attribution required, what was checked, and where the editable project and output live.

## Read when needed

- Flair package format and integration: `.agents/skills/flair-scene-assets/SKILL.md`
- Catalog licensing and placement: `.agents/skills/audio-catalog/SKILL.md` and `AUDIO_CATALOG.md`
- Scene, timing, checks, and render contract: `.agents/skills/hyperframes/SKILL.md`
- Detailed animation and transitions: `.agents/skills/hyperframes/references/motion.md`
