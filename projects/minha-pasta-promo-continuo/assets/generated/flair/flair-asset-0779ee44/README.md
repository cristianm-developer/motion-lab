# Aurora

This folder is an animated visual asset package for the local HyperFrames lab. Flair creates the shader/vector asset; HyperFrames owns the parent timeline, edit, assembly, audio, and final render. This package does not create a video project or render a finished video.

## Add it to a HyperFrames project

1. Keep this folder under the target project's `assets/generated/flair/flair-asset-0779ee44` path (it is already there when using the lab root).
2. Copy the HTML and `<style>` block from `flair-layer.fragment.html` into the scene's `<template>`; edit `data-start` and `data-duration` to place the layer on the video timeline.
3. In that scene's module script, import `mountFlairAsset` from `../assets/generated/flair/flair-asset-0779ee44/flair-asset.js` and call it with the layer element. Await its returned promise before registering the scene's existing paused root timeline. Do not create a second root timeline.
4. Use HyperFrames to place other scenes, footage, captions and audio, then run its local check and render.

The module responds to HyperFrames' exact `hf-seek` time and can render the same timestamp repeatedly. It includes a synchronous WebGL readback before capture. It uses only the bundled Flair runtime and this local bridge. Keep `licenses/FLAIR-MIT-LICENSE.txt` with the asset.
