import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import cusbLogo from "@/assets/logo/cusb_logo.png";

export function SplashScreen() {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Reduced timeout to make the site feel faster
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="splash"
          initial={{ opacity: 1 }}
          // Removed blur filter to prevent lag/frame-drops for butter smooth performance
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#050B14]"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <img 
              src={cusbLogo} 
              alt="IEEE CUSB Logo" 
              className="h-64 w-auto object-contain drop-shadow-[0_0_20px_rgba(255,255,255,0.15)]" 
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
