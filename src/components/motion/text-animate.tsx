import { createElement, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { viewportOnce } from "@/lib/motion";

type Props = {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  by?: "word" | "char";
  trigger?: "mount" | "view";
};

/** Splits text into words/chars and reveals each with a blur-up fade. */
export function TextAnimate({
  text,
  className,
  delay = 0,
  stagger = 0.06,
  as = "span",
  by = "word",
  trigger = "view",
}: Props) {
  const reduce = useReducedMotion();
  const Tag = motion[as] as typeof motion.span;
  const parts = by === "word" ? text.split(/(\s+)/) : Array.from(text);

  if (reduce) {
    return createElement(as, { className }, text);
  }

  return (
    <Tag
      className={className}
      initial="hidden"
      {...(trigger === "view"
        ? { whileInView: "show", viewport: viewportOnce }
        : { animate: "show" })}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: stagger, delayChildren: delay } },
      }}
      aria-label={text}
    >
      {parts.map((part, i) =>
        /^\s+$/.test(part) ? (
          <span key={i} aria-hidden>
            {part}
          </span>
        ) : (
          <span
            key={i}
            aria-hidden
            style={{
              display: "inline-block",
              overflow: "hidden",
              verticalAlign: "top",
              paddingBottom: "0.2em",
              marginBottom: "-0.2em",
            }}
          >
            <motion.span
              style={{ display: "inline-block", willChange: "transform" }}
              variants={{
                hidden: { y: "100%", opacity: 0, filter: "blur(8px)" },
                show: {
                  y: "0%",
                  opacity: 1,
                  filter: "blur(0px)",
                  transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
                },
              }}
            >
              {part as ReactNode}
            </motion.span>
          </span>
        )
      )}
    </Tag>
  );
}