import { useEffect, useId, useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type Props = {
  width?: number;
  height?: number;
  numSquares?: number;
  className?: string;
  maxOpacity?: number;
  duration?: number;
};

/** Subtle animated grid: faint static grid + a handful of slowly flickering squares. */
export function AnimatedGridPattern({
  width = 56,
  height = 56,
  numSquares = 24,
  className,
  maxOpacity = 0.18,
  duration = 5,
}: Props) {
  const id = useId();
  const ref = useRef<SVGSVGElement>(null);
  const [dims, setDims] = useState({ w: 0, h: 0 });

  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry.contentRect;
      setDims({ w, h });
    });
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  const cols = Math.max(1, Math.floor(dims.w / width));
  const rows = Math.max(1, Math.floor(dims.h / height));

  const squares = Array.from({ length: numSquares }).map((_, i) => ({
    id: i,
    x: Math.floor(Math.random() * cols) * width,
    y: Math.floor(Math.random() * rows) * height,
    delay: Math.random() * duration,
  }));

  return (
    <svg
      ref={ref}
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 h-full w-full fill-foreground/[0.04] stroke-foreground/[0.08]",
        "[mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black_30%,transparent_75%)]",
        className
      )}
    >
      <defs>
        <pattern id={id} width={width} height={height} patternUnits="userSpaceOnUse">
          <path d={`M ${width} 0 L 0 0 0 ${height}`} fill="none" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} strokeWidth={0} />
      <svg x="0" y="0" className="overflow-visible">
        {dims.w > 0 &&
          squares.map((s) => (
            <motion.rect
              key={s.id}
              width={width - 1}
              height={height - 1}
              x={s.x + 0.5}
              y={s.y + 0.5}
              strokeWidth={0}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, maxOpacity, 0] }}
              transition={{
                duration,
                repeat: Infinity,
                delay: s.delay,
                ease: "easeInOut",
              }}
            />
          ))}
      </svg>
    </svg>
  );
}