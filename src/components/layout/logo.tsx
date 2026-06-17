import { Link } from "@tanstack/react-router";
import cusbLogo from "@/assets/logo/cusb_logo.png";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={`group inline-flex items-center gap-3 ${className}`}>
      <img 
        src={cusbLogo} 
        alt="IEEE CUSB Logo" 
        className="h-16 w-auto object-contain drop-shadow-[0_0_10px_rgba(255,255,255,0.1)] transition-transform group-hover:scale-105" 
      />
      <span className="text-xl font-bold tracking-tight text-foreground font-display">
        IEEE CUSB
      </span>
    </Link>
  );
}