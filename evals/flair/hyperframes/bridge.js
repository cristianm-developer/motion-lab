/**
 * Connect a synchronous Flair frame renderer to HyperFrames' local seek clock.
 * HyperFrames dispatches `hf-seek` after seeking the paused composition root.
 */
export function bindFlairToHyperFrames({ target = window, renderFrame, durationSeconds, startSeconds = 0, fps = 30 }) {
  if (typeof renderFrame !== 'function') throw new TypeError('Pass renderFrame(seconds, frameOptions).');
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) throw new RangeError('durationSeconds must be positive.');
  if (!Number.isFinite(startSeconds) || startSeconds < 0) throw new RangeError('startSeconds must be zero or greater.');

  const onSeek = (event) => {
    const globalTime = Number(event.detail?.time);
    if (!Number.isFinite(globalTime)) return;
    const localTime = Math.max(0, Math.min(durationSeconds, globalTime - startSeconds));
    renderFrame(localTime, { delta: 1 / fps, frame: Math.round(localTime * fps) });
  };
  target.addEventListener('hf-seek', onSeek);

  return {
    renderAt(seconds) {
      const localTime = Math.max(0, Math.min(durationSeconds, seconds));
      renderFrame(localTime, { delta: 1 / fps, frame: Math.round(localTime * fps) });
    },
    dispose() { target.removeEventListener('hf-seek', onSeek); },
  };
}
