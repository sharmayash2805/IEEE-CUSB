import { useEffect, useState } from "react";
import { motion, useMotionValue } from "framer-motion";

export function CustomCursor() {
  const [isHovering, setIsHovering] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  // Use raw MotionValues instead of useSpring to guarantee ZERO lag.
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  useEffect(() => {
    // Hide default cursor globally on desktop
    const style = document.createElement("style");
    style.innerHTML = `
      @media (pointer: fine) {
        * { cursor: none !important; }
      }
    `;
    document.head.appendChild(style);

    const updateMousePosition = (e: MouseEvent) => {
      setIsVisible(true);
      // Set values instantly with no spring/damping physics
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    const handleMouseEnter = () => {
      setIsVisible(true);
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName.toLowerCase() === "button" ||
        target.tagName.toLowerCase() === "a" ||
        target.closest("button") ||
        target.closest("a")
      ) {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };

    window.addEventListener("mousemove", updateMousePosition);
    window.addEventListener("mouseover", handleMouseOver);
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);

    return () => {
      window.removeEventListener("mousemove", updateMousePosition);
      window.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
      document.head.removeChild(style);
    };
  }, [cursorX, cursorY]);

  return (
    <motion.div
      className="pointer-events-none fixed left-0 top-0 z-[9999] rounded-full hidden sm:flex items-center justify-center overflow-hidden"
      style={{
        x: cursorX,
        y: cursorY,
        translateX: "-50%",
        translateY: "-50%",
        border: "1.5px solid var(--color-primary)",
      }}
      animate={{
        width: isHovering ? 64 : 12,
        height: isHovering ? 64 : 12,
        opacity: isVisible ? 1 : 0,
      }}
      transition={{ 
        width: { type: "spring", stiffness: 400, damping: 28 },
        height: { type: "spring", stiffness: 400, damping: 28 },
        opacity: { duration: 0.15 }
      }}
    >
      <motion.div
        className="absolute inset-0 rounded-full bg-primary"
        animate={{ opacity: isHovering ? 0.1 : 1 }}
        transition={{ duration: 0.2 }}
      />
    </motion.div>
  );
}
