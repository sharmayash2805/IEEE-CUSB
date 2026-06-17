import type { ReactNode } from "react";
import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import { viewportOnce } from "@/lib/motion";

type Props = Omit<HTMLMotionProps<"div">, "children"> & {
  children?: ReactNode;
  delay?: number;
  duration?: number;
  y?: number;
  blur?: number;
  inView?: boolean;
};

export function BlurFade({
  children,
  delay = 0,
  duration = 0.6,
  y = 12,
  blur = 6,
  inView = true,
  ...rest
}: Props) {
  const reduce = useReducedMotion();
  if (reduce) return <div {...(rest as React.HTMLAttributes<HTMLDivElement>)}>{children}</div>;
  const variants = {
    hidden: { opacity: 0, y, filter: `blur(${blur}px)` },
    show: { opacity: 1, y: 0, filter: "blur(0px)" },
  } as const;
  return (
    <motion.div
      initial="hidden"
      {...(inView
        ? { whileInView: "show", viewport: viewportOnce }
        : { animate: "show" })}
      variants={variants}
      transition={{ duration, delay, ease: [0.16, 1, 0.3, 1] }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}