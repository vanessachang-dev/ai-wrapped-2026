import React, { useEffect, useRef } from 'react';

interface TopographicCanvasProps {
  strokeColor: string;
  secondaryColor?: string;
  paused: boolean;
  getEnergy?: () => number;
  variant?: 'rings' | 'waves' | 'radial' | 'grid';
  opacity?: number;
}

/**
 * Audio-reactive topographic contour canvas inspired by Spotify Wrapped 2026.
 * Renders crisp organic elevation rings / contour waves that breathe with the beat.
 */
export const TopographicCanvas: React.FC<TopographicCanvasProps> = ({
  strokeColor,
  secondaryColor,
  paused,
  getEnergy,
  variant = 'rings',
  opacity = 0.28,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let lastTime = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!paused) {
        phaseRef.current += dt * 0.9;
      }

      const energy = getEnergy ? getEnergy() : 0.25;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      const t = phaseRef.current;
      const pulse = 1 + energy * 0.14;

      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.lineWidth = 1.35;

      if (variant === 'rings' || variant === 'radial') {
        const cx = w * (variant === 'radial' ? 0.5 : 0.52);
        const cy = h * (variant === 'radial' ? 0.48 : 0.44);
        const ringCount = variant === 'radial' ? 11 : 10;

        for (let r = 0; r < ringCount; r++) {
          const baseRadius = (28 + r * 36) * pulse;
          ctx.beginPath();
          ctx.strokeStyle =
            secondaryColor && r % 2 === 1 ? secondaryColor : strokeColor;
          const steps = 84;
          for (let i = 0; i <= steps; i++) {
            const angle = (i / steps) * Math.PI * 2;
            const wobble =
              Math.sin(angle * 3 + t + r * 0.45) * (9 + energy * 14) +
              Math.cos(angle * 5 - t * 1.2 + r * 0.3) * (5 + energy * 8);
            const rad = baseRadius + wobble;
            const x = cx + Math.cos(angle) * rad;
            const y = cy + Math.sin(angle) * rad * 1.12;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.stroke();
        }
      } else if (variant === 'waves') {
        const lines = 14;
        for (let i = 0; i < lines; i++) {
          ctx.beginPath();
          ctx.strokeStyle =
            secondaryColor && i % 3 === 0 ? secondaryColor : strokeColor;
          const yBase = (h / (lines + 1)) * (i + 1);
          for (let x = -10; x <= w + 10; x += 12) {
            const nx = x / w;
            const y =
              yBase +
              Math.sin(nx * 5.2 + t * 1.1 + i * 0.55) * (14 + energy * 18) +
              Math.cos(nx * 9.5 - t * 0.8 + i * 0.3) * (6 + energy * 9);
            if (x <= -10) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else {
        // Organic warped topographic grid
        const cols = 8;
        const rows = 14;
        ctx.strokeStyle = strokeColor;
        for (let c = 1; c < cols; c++) {
          ctx.beginPath();
          const xBase = (w / cols) * c;
          for (let y = 0; y <= h; y += 16) {
            const x =
              xBase + Math.sin(y * 0.012 + t + c) * (8 + energy * 12);
            if (y === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        for (let r = 1; r < rows; r++) {
          ctx.beginPath();
          ctx.strokeStyle =
            secondaryColor && r % 2 === 0 ? secondaryColor : strokeColor;
          const yBase = (h / rows) * r;
          for (let x = 0; x <= w; x += 16) {
            const y =
              yBase + Math.cos(x * 0.014 - t + r) * (7 + energy * 10);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }

      ctx.restore();
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [strokeColor, secondaryColor, paused, getEnergy, variant, opacity]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full z-[1]"
    />
  );
};
