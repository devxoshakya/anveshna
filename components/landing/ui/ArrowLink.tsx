import Link from "next/link";
import { type ReactNode } from "react";
import { ArrowRight } from "lucide-react";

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
