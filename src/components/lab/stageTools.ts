/** opens the element full screen, or leaves full screen */
export function toggleFullscreen(el: HTMLElement | null) {
  if (!el) return;
  if (document.fullscreenElement) document.exitFullscreen?.();
  else el.requestFullscreen?.().catch(() => undefined);
}

/** saves what a canvas shows now as a picture with a caption underneath */
export function saveSnapshot(canvas: HTMLCanvasElement | null | undefined, name: string, caption = '') {
  if (!canvas) return;
  const bar = Math.round(canvas.width * 0.05);
  const out = document.createElement('canvas');
  out.width = canvas.width;
  out.height = canvas.height + bar;
  const ctx = out.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#0A0C14';
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(canvas, 0, 0);
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#E8ECFA';
  ctx.font = `600 ${Math.round(bar * 0.42)}px Inter, system-ui, sans-serif`;
  ctx.fillText(caption || name, bar * 0.5, canvas.height + bar / 2, out.width * 0.72);
  ctx.fillStyle = '#97A1C4';
  ctx.font = `500 ${Math.round(bar * 0.36)}px Inter, system-ui, sans-serif`;
  ctx.textAlign = 'right';
  ctx.fillText('STEM Visualizer', out.width - bar * 0.5, canvas.height + bar / 2);
  out.toBlob((blob) => {
    if (!blob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${name}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }, 'image/png');
}
