# Mografy workspace

This folder is a Mografy workspace, set up by `npx mografy@latest init`. Mografy and its extras are installed here
(node_modules/mografy), not globally. The Mografy Skill is installed separately: `npx skills add mografy/mografy` in this
folder (.agents/skills/mografy, .claude/skills/mografy). Every command below runs from this folder or any folder inside
it, and defaults to it.

- projects/   the user's films, one project each (mografy.json + scenes/). Create a new film with
              `npx mografy init projects/<name>`, never in the workspace root.
- examples/   reference films, all installed by init (offline). Read them, do not edit them in place;
              `npx mografy add <film> projects/<name>` copies one into a film of your own.
- showcase/   films from the website's showcase: `npx mografy add showcase/ <film>` downloads one (none at first).
- templates/  Mografy Templates, all installed by init (offline). `npx mografy add <template...> projects/<name>`
              copies templates into a film. Do not edit them here.
- projects/.components  the built-in components (hidden). Mografy's own folders inside projects/ start with a dot.

Extras came with Mografy (node_modules/mografy/extras) and are copied into one film only when it needs them, offline:
`npx mografy add <extra...> projects/<name>`. A scene can import an extra (`./cinema.js`) only after that.
  cinema       Camera moves on stills, transitions and atmosphere
  cjk          Chinese and Japanese typography, vertical text and two Noto CJK subsets (about 9.5 MB)
  three        3D layers with Three.js r186 (about 0.8 MB)
  d3           Data visualisation with D3 7.9 on canvas: scales, shapes, layouts, maps, axes (about 0.23 MB)
  p5           Generative sketches with p5.js 2.4 driven frame by frame (about 1.2 MB, LGPL-2.1)
  music        Contextual score generator (Python 3 with numpy, ffmpeg for MP3)
  walkthrough  Product walkthroughs: redrawn app screens, cameras, cursor and taps
  stage        Product UI loops: a script over state, windows and phones, placeholder lines, rolling numbers, looks
`npx mografy add` and `npx mografy --help` list them too. Each extra's guide is in the Mografy Skill's references/.

Open the player: `npx mografy dev`. Check, review and export a project: `npx mografy check|review|export projects/<name>`.
MCP: `npx -y mografy mcp` started in this folder works with this workspace. Update: `npx mografy@latest init` here.
Before writing a scene, use the Mografy Skill. If it is missing, ask the user to run `npx skills add mografy/mografy` here,
or read it with the MCP read_guide tool.
