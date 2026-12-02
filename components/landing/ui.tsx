"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";

export function useStageTheme(): "light" | "dark" {
  const { resolvedTheme } = useTheme();
  // Assume dark until the stored preference resolves, so stages never paint
  // the light palette on a first visit.
  return resolvedTheme === "light" ? "light" : "dark";
}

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

export function ArrowLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link href={href} className={`lp-arrow-link ${className}`}>
      <span>{children}</span>
      <ArrowRight size={15} strokeWidth={1.8} aria-hidden />
    </Link>
  );
}

export function ArrowButton({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`lp-button lp-button--${variant} ${className}`}
    >
      <span>{children}</span>
      <span className="lp-button__icon" aria-hidden>
        <ArrowRight size={15} strokeWidth={2} />
      </span>
    </Link>
  );
}

export function ExternalArrowLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="lp-arrow-link lp-arrow-link--external"
    >
      <span>{children}</span>
      <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden />
    </a>
  );
}

export function Cover({
  src,
  alt,
  className = "",
  eager = false,
}: {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
}) {
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      draggable={false}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="lp-kbd">{children}</kbd>;
}
