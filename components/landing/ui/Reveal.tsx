"use client";

import { type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

export function Reveal({
  children,
  delay = 0,
  y = 18,
  blur = false,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  blur?: boolean;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      data-reveal=""
      initial={
        reduced
          ? false
          : {
              opacity: 0,
              y,
              ...(blur ? { filter: "blur(9px)", scale: 0.992 } : null),
            }
      }
      whileInView={
        reduced
          ? undefined
          : {
              opacity: 1,
              y: 0,
              ...(blur ? { filter: "blur(0px)", scale: 1 } : null),
            }
      }
      viewport={{ once: true, margin: "-10% 0px -10% 0px" }}
      transition={{
        duration: blur ? 0.9 : 0.75,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}
