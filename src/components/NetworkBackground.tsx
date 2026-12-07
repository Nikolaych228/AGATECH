import { useEffect, useRef } from 'react';

type NodePoint = {
  x: number;
  y: number;
  originX: number;
  originY: number;
  phase: number;
  radius: number;
};

/** A subtle AGATECH-style particle mesh that follows the pointer without blocking UI. */
export default function NetworkBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const context = canvas?.getContext('2d');
    if (!canvas || !host || !context) return;

    const ctx = context;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nodes: NodePoint[] = [];
    const pointer = { x: -1000, y: -1000, active: false };
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let visible = false;
    let time = 0;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      nodes.length = 0;
      const count = Math.max(14, Math.min(64, Math.round((width * height) / 30000)));
      for (let i = 0; i < count; i += 1) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        nodes.push({ x, y, originX: x, originY: y, phase: Math.random() * Math.PI * 2, radius: 1.1 + Math.random() * 1.35 });
      }
      draw(0);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = host.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = pointer.x >= 0 && pointer.x <= width && pointer.y >= 0 && pointer.y <= height;
    };
    const onPointerLeave = () => { pointer.active = false; pointer.x = -1000; pointer.y = -1000; };

    const draw = (delta: number) => {
      time += delta;
      ctx.clearRect(0, 0, width, height);
      const connectionDistance = Math.max(105, Math.min(180, width * 0.105));

      nodes.forEach((node) => {
        const driftX = Math.sin(time * 0.00042 + node.phase) * 13;
        const driftY = Math.cos(time * 0.00034 + node.phase * 1.3) * 11;
        let targetX = node.originX + driftX;
        let targetY = node.originY + driftY;
        if (pointer.active && !reducedMotion) {
          const dx = node.x - pointer.x;
          const dy = node.y - pointer.y;
          const distance = Math.max(1, Math.hypot(dx, dy));
          const influence = Math.max(0, 1 - distance / 230);
          targetX += (dx / distance) * influence * 28;
          targetY += (dy / distance) * influence * 28;
        }
        const easing = reducedMotion ? 1 : 0.018;
        node.x += (targetX - node.x) * easing;
        node.y += (targetY - node.y) * easing;
      });

      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          if (distance > connectionDistance) continue;
          const pointerBoost = pointer.active
            ? Math.max(0, 1 - Math.hypot((a.x + b.x) / 2 - pointer.x, (a.y + b.y) / 2 - pointer.y) / 260) * 0.12
            : 0;
          const opacity = (1 - distance / connectionDistance) * 0.15 + pointerBoost;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(1, 107, 255, ${opacity.toFixed(3)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      nodes.forEach((node) => {
        const nearPointer = pointer.active ? Math.max(0, 1 - Math.hypot(node.x - pointer.x, node.y - pointer.y) / 220) : 0;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius + nearPointer * 1.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(1, 107, 255, ${0.22 + nearPointer * 0.48})`;
        if (nearPointer > 0.05) {
          ctx.shadowColor = 'rgba(1, 107, 255, 0.45)';
          ctx.shadowBlur = 10 + nearPointer * 12;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.fill();
      });
      ctx.shadowBlur = 0;
    };

    let previous = 0;
    const animate = (now: number) => {
      if (!visible || reducedMotion) return;
      const delta = previous ? Math.min(32, now - previous) : 16;
      previous = now;
      draw(delta);
      frame = window.requestAnimationFrame(animate);
    };
    const start = () => {
      if (visible && !reducedMotion && !frame) frame = window.requestAnimationFrame(animate);
      if (reducedMotion) draw(0);
    };
    const stop = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start(); else stop();
    }, { rootMargin: '120px' });
    observer.observe(host);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('blur', onPointerLeave);
    resize();

    return () => {
      stop();
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('blur', onPointerLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="network-background" aria-hidden="true" />;
}
