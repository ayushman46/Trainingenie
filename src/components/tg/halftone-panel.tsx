import type { ReactNode } from "react";

/**
 * A bulb-red panel with a halftone dot field fading across it: the print texture behind the area
 * tabs and the programme cards. Children sit above the dots. `tone="night"` is the deep maroon of
 * the dark band; `tone="red"` (default) the bulb red. `dotsClassName` places the dot field (it fills
 * the panel by default): a panel of body text keeps the dots to one edge, clear of the words.
 */
export function HalftonePanel({ tone = "red", angle = "200deg", dotsClassName = "inset-0", className = "", children }: { tone?: "red" | "night"; angle?: string; dotsClassName?: string; className?: string; children?: ReactNode }) {
  return <div className={`relative isolate overflow-hidden ${tone === "night" ? "bg-night" : "bg-accent"} ${className}`}>
    <div aria-hidden="true" className={`halftone absolute -z-10 text-white/40 ${dotsClassName}`} style={{ ["--halftone-angle" as string]: angle }} />
    {children}
  </div>;
}
