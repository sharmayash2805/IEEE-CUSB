import { motion, useScroll, useVelocity, useSpring, useTransform } from "framer-motion";
import { ReactNode } from "react";

export function VelocityScroll({ children, className, maxSkew = 15 }: { children: ReactNode, className?: string, maxSkew?: number }) {
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 400 });
  const skewY = useTransform(smoothVelocity, [-1000, 1000], [-maxSkew, maxSkew]);

  return (
    <motion.div style={{ skewY }} className={className}>
      {children}
    </motion.div>
  );
}
