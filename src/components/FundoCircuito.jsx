import { useEffect, useRef } from 'react';

function circle(ctx, x, y, radius, color, alpha, lineWidth = 1, dash = []) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function gear(ctx, x, y, radius, teeth, angle, colors) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = colors.line;
  ctx.lineWidth = 1.2;
  ctx.globalAlpha = 0.57;
  const pitch = Math.PI * 2 / teeth;
  const root = radius * 0.84;
  const points = [[0, root], [.16, root], [.28, radius], [.65, radius], [.8, root], [1, root]];
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    points.forEach(([offset, distance], j) => {
      const theta = (i + offset) * pitch;
      const px = Math.cos(theta) * distance;
      const py = Math.sin(theta) * distance;
      if (i === 0 && j === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
  }
  ctx.closePath();
  ctx.stroke();
  circle(ctx, 0, 0, radius * .72, colors.line, .55, 1);
  circle(ctx, 0, 0, radius * .66, colors.line, .22, .8);
  circle(ctx, 0, 0, radius * .245, colors.line, .64, 1.1);
  circle(ctx, 0, 0, radius * .175, colors.line, .46, .85);
  ctx.globalAlpha = .43;
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    const outer = radius * .60, inner = radius * .29;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a - .09) * inner, Math.sin(a - .09) * inner);
    ctx.lineTo(Math.cos(a - .19) * outer, Math.sin(a - .19) * outer);
    ctx.moveTo(Math.cos(a + .09) * inner, Math.sin(a + .09) * inner);
    ctx.lineTo(Math.cos(a + .19) * outer, Math.sin(a + .19) * outer);
    ctx.stroke();
    circle(ctx, Math.cos(a + Math.PI / 6) * radius * .48, Math.sin(a + Math.PI / 6) * radius * .48, radius * .022, colors.line, .52, .75);
  }
  ctx.restore();
  circle(ctx, x, y, radius * .895, colors.accent, .2, .8, [2, 5]);
  ctx.save();
  ctx.strokeStyle = colors.accent;
  ctx.globalAlpha = .4;
  ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x + 4, y); ctx.moveTo(x, y - 4); ctx.lineTo(x, y + 4); ctx.stroke();
  ctx.restore();
}

export default function FundoCircuito({ theme, paused }) {
  const canvasRef = useRef(null);
  const angleRef = useRef(.12);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return undefined;
    let width = 0, height = 0, ratio = 1, frame = 0, last = 0;
    const css = getComputedStyle(canvas);
    const colors = { grid: css.getPropertyValue('--grid').trim(), line: css.getPropertyValue('--graphic').trim(), accent: css.getPropertyValue('--accent').trim() };
    function draw() {
      if (!width || !height) return;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const d = Math.min(width, height), mobile = width < 650;
      const large = Math.min(d * (mobile ? .37 : .44), 390), small = large * .66;
      const x1 = width * (mobile ? .88 : .79), y1 = height * (mobile ? .65 : .43);
      const distance = (large + small) * .92;
      const x2 = x1 + distance * Math.cos(2.38), y2 = y1 + distance * Math.sin(2.38);
      ctx.save(); ctx.strokeStyle = colors.grid; ctx.globalAlpha = .47; ctx.lineWidth = .75;
      const step = Math.max(40, d / 8.8);
      ctx.beginPath();
      for (let x = width % step / 2; x < width; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
      for (let y = height % step / 2; y < height; y += step) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
      ctx.stroke(); ctx.restore();
      circle(ctx, x1, y1, large * 1.23, colors.line, .14, .75, [2, 8]);
      circle(ctx, x2, y2, small * 1.2, colors.line, .17, .7, [2, 7]);
      gear(ctx, x1, y1, large, 20, angleRef.current, colors);
      gear(ctx, x2, y2, small, 13, -angleRef.current * 20 / 13 + .21, colors);
    }
    function resize() {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width; height = bounds.height;
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
      draw();
    }
    function tick(now) {
      if (last) angleRef.current += Math.min(now - last, 50) * .000072;
      last = now;
      draw();
      frame = requestAnimationFrame(tick);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    if (!paused) frame = requestAnimationFrame(tick);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [theme, paused]);
  return <div className="engineering-background" aria-hidden="true"><canvas ref={canvasRef} /></div>;
}
