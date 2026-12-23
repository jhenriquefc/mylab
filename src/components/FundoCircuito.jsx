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
  ctx.globalAlpha = 0.82;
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
  const fill = ctx.createRadialGradient(0, 0, radius * .23, 0, 0, radius);
  fill.addColorStop(0, colors.inner);
  fill.addColorStop(.73, colors.outer);
  fill.addColorStop(1, colors.inner);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.stroke();
  circle(ctx, 0, 0, radius * .72, colors.line, .78, 1);
  circle(ctx, 0, 0, radius * .66, colors.line, .48, .8);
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
  for (let i = 0; i < teeth; i++) {
    const a = i * pitch;
    const px = Math.cos(a) * radius * .78;
    const py = Math.sin(a) * radius * .78;
    circle(ctx, px, py, radius * .018, colors.accent, .46, 1);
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
    let targetX = 0, targetY = 0, offsetX = 0, offsetY = 0;
    const css = getComputedStyle(canvas);
    const colors = { grid: css.getPropertyValue('--grid').trim(), line: css.getPropertyValue('--graphic').trim(), accent: css.getPropertyValue('--accent').trim(), inner: css.getPropertyValue('--gear-inner').trim(), outer: css.getPropertyValue('--gear-outer').trim() };
    function draw() {
      if (!width || !height) return;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const d = Math.min(width, height), mobile = width < 760;
      const large = Math.min(d * (mobile ? .45 : .49), 420), small = large * .66;
      const x1 = width * .83 + offsetX, y1 = height * (mobile ? .78 : .43) + offsetY;
      const distance = (large + small) * .92;
      const x2 = x1 + distance * Math.cos(2.38), y2 = y1 + distance * Math.sin(2.38);
      ctx.save(); ctx.strokeStyle = colors.grid; ctx.globalAlpha = .67; ctx.lineWidth = .75;
      const step = Math.max(40, d / 8.8);
      ctx.beginPath();
      for (let x = width % step / 2; x < width; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
      for (let y = height % step / 2; y < height; y += step) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
      ctx.stroke(); ctx.restore();
      circle(ctx, x1, y1, large * 1.23, colors.line, .4, .85, [2, 8]);
      circle(ctx, x2, y2, small * 1.2, colors.line, .35, .8, [2, 7]);
      // The construction lines remain fixed while the meshing gears rotate.
      ctx.save();
      ctx.strokeStyle = colors.accent; ctx.globalAlpha = .32; ctx.lineWidth = 1;
      ctx.setLineDash([6, 6]); ctx.beginPath();
      ctx.moveTo(x1, 0); ctx.lineTo(x1, height); ctx.moveTo(0, y1); ctx.lineTo(width, y1);
      ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.restore();
      gear(ctx, x1, y1, large, 20, angleRef.current, colors);
      gear(ctx, x2, y2, small, 13, -angleRef.current * 20 / 13 + .21, colors);
      const satellite = large * .43;
      const x3 = x1 + (large + satellite) * .92 * Math.cos(-1.42);
      const y3 = y1 + (large + satellite) * .92 * Math.sin(-1.42);
      gear(ctx, x3, y3, satellite, 9, -angleRef.current * 20 / 9 + .36, colors);
      const orbit = angleRef.current * 2.6;
      const orbitRadius = large * 1.23;
      ctx.save(); ctx.fillStyle = colors.accent; ctx.shadowColor = colors.accent; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(x1 + Math.cos(orbit) * orbitRadius, y1 + Math.sin(orbit) * orbitRadius, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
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
      offsetX += (targetX - offsetX) * .045;
      offsetY += (targetY - offsetY) * .045;
      draw();
      frame = requestAnimationFrame(tick);
    }
    const hero = canvas.closest('.hero');
    function pointerMove(event) {
      if (event.pointerType !== 'mouse') return;
      const rect = canvas.getBoundingClientRect();
      targetX = (event.clientX - rect.left - width / 2) * .022;
      targetY = (event.clientY - rect.top - height / 2) * .022;
    }
    function pointerLeave() { targetX = 0; targetY = 0; }
    if (!paused) {
      hero?.addEventListener('pointermove', pointerMove);
      hero?.addEventListener('pointerleave', pointerLeave);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    if (!paused) frame = requestAnimationFrame(tick);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); hero?.removeEventListener('pointermove', pointerMove); hero?.removeEventListener('pointerleave', pointerLeave); };
  }, [theme, paused]);
  return <div className="engineering-background" aria-hidden="true"><canvas ref={canvasRef} /></div>;
}
