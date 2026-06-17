import { useEffect, useState } from "react";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%-&*+";

export function TextScramble({ text, duration = 1000, delay = 0, className }: { text: string, duration?: number, delay?: number, className?: string }) {
  const [displayText, setDisplayText] = useState(text.replace(/./g, ' '));
  
  useEffect(() => {
    let startTime: number;
    let animationFrame: number;
    let timeoutId: NodeJS.Timeout;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      
      if (progress >= duration) {
        setDisplayText(text);
        return;
      }

      const ratio = progress / duration;
      const currentLength = Math.floor(text.length * ratio);
      
      let scrambled = text.substring(0, currentLength);
      for (let i = currentLength; i < text.length; i++) {
        if (text[i] === " ") {
          scrambled += " ";
        } else {
          scrambled += CHARS[Math.floor(Math.random() * CHARS.length)];
        }
      }
      
      setDisplayText(scrambled);
      animationFrame = requestAnimationFrame(animate);
    };

    timeoutId = setTimeout(() => {
      animationFrame = requestAnimationFrame(animate);
    }, delay);

    return () => {
      clearTimeout(timeoutId);
      cancelAnimationFrame(animationFrame);
    };
  }, [text, duration, delay]);

  return <span className={className}>{displayText}</span>;
}
