---
name: excalimate
description: Create agent-authored Excalidraw-style vector diagrams and whiteboard animations with Excalimate MCP, then export assets for HyperFrames. Use for animated explainers, flowcharts, sequences, and diagram-led motion graphics.
---

# Excalimate

Use Excalimate when the requested visual is primarily a diagram or whiteboard-style explanation: architecture maps, flowcharts, sequence diagrams, timelines, and animated concept explainers. Codex should author the scene and its motion from the request; do not ask the person to draw it by hand. For general motion design, kinetic type, or effects without a diagram, use the motion-graphics orchestrator to select a better-fit skill.

## Author through MCP

Use Excalimate's MCP tools when available. The published package starts a local HTTP server with `npx @excalimate/mcp-server` at `http://127.0.0.1:3001/mcp`; keep it bound to loopback. The server performs deterministic local authoring and does not send scene content to an AI service. Live preview and browser export use Excalimate's web editor. The editor connects to the per-session URL printed by the local MCP server; Codex should perform that pairing through an available browser-control tool instead of asking the person to draw or configure the scene.

If the server is unavailable, check the current project and Codex MCP configuration. When the user asks for an Excalimate deliverable and the package is missing, start the documented local MCP server on demand; don't expose it to the network. Preserve existing MCP settings when adding any configuration. Never claim to have used Excalimate tools that are not present in the session.

At the beginning of an authoring session, use `read_me` and `get_examples` for the current element schema and animation patterns. Prefer the structured V2 action workflow:

1. Create the diagram with `create_scene` or extend it with `add_elements`.
2. Add motion with `auto_animate` using an explicit element scope and style, `apply_animation_preset`, `upsert_action_sequence`, and `create_camera_move` where they fit.
3. Use raw keyframes for specific timing or property control that the action tools cannot express.
4. Inspect the result with `get_scene`, `get_action_sequence`, `get_timeline`, and `validate_project`; use visibility/alignment inspection tools when useful.
5. Save a local checkpoint before export. `share_project` is deprecated and intentionally returns an error; use `save_checkpoint` for local handoff.

Build the requested content directly from supplied facts. Keep labels short and readable, establish a clear reading order, and animate reveals in the order a viewer should understand the diagram. Choose a fitting aspect ratio and clip duration from the destination. Use Excalimate's specialized diagram skills if they are installed for this workspace; otherwise use `get_examples` and `read_me` rather than assuming remote skill files exist.

## Export and HyperFrames handoff

The MCP server authors and checkpoints projects; its documented tools do not export rendered video files. For a requested deliverable, use browser control to open the paired Excalimate editor, review the animation, and export the requested format there. Verify the exported file exists before reporting it. If browser control is unavailable, save the local checkpoint and state that the render/export step remains; do not ask the person to create the diagram manually.

Keep the editable project/checkpoint and exported file together under `assets/generated/excalimate/<short-name>/` in the HyperFrames project. Preserve any source assets and license/provenance notices required by the project.

Choose an export that fits the request: Lottie or animated SVG for vector playback where the target renderer supports it; WebM/MP4 for a rendered clip; GIF for a compact preview; stills only when a static asset was requested. Check transparency and codec support before promising alpha. Review the rendered output, not only the project JSON.

When composing a final HyperFrames video, HyperFrames owns the global timeline, scene timing, and final render. Integrate the exported asset with the runtime the composition supports; do not leave a separate player on an uncontrolled clock. If the selected format cannot be reliably sought by the existing composition, convert it to a deterministic local video or image sequence before integrating it. Follow `.agents/skills/hyperframes/SKILL.md` and its runtime guidance for the final composition.

## Boundaries and caveats

- Excalimate is specialized for Excalidraw-style diagrams and keyframe animation. It is not a general vector illustration package or the final timeline authority for a HyperFrames film.
- Its MCP package is still 0.x. The repository warns that substantial portions were AI-built and cleanup/fixes are ongoing; validate projects and exports, and save checkpoints as you iterate.
- HTTP mode enables live preview but requires the paired browser app. The MCP server defaults to local loopback; do not expose it to a network without the documented authentication and origin controls.
- Do not create hosted share links or upload project content unless the person explicitly asks for sharing. Use local checkpoints and exported assets for ordinary work.

## References

- [Excalimate repository and current setup](https://github.com/excalimate/excalimate)
- [MCP server workflow and tool reference](https://github.com/excalimate/excalimate/blob/main/mcp-server/README.md)
- [V2 MCP protocol and security notes](https://github.com/excalimate/excalimate/blob/main/docs/mcp-v2.md)
