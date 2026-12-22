import { useEffect, useRef } from 'react';

/** One tick per word's first year, `x` from 0 to 1. A canvas, because there are thousands of them. */
export default function Births({ ticks }: { ticks: { x: number; c: string }[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = cv.clientWidth;
      const h = cv.clientHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      const ctx = cv.getContext('2d');
      if (!ctx) return;
      ctx.scale(dpr, dpr);
      ctx.globalAlpha = 0.85;
      for (const { x, c } of ticks) {
        ctx.fillStyle = c;
        ctx.fillRect(x * w - 0.75, 0, 1.5, h);
      }
    };
    const ro = new ResizeObserver(draw);
    ro.observe(cv);
    return () => ro.disconnect();
  }, [ticks]);
  return <canvas ref={ref} className="tm__births" aria-hidden="true" />;
}
