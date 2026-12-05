"use client"

import { Search } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { useEffect, useState } from "react"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { SearchBox } from "@/components/layout/SearchBox"

export function Navbar() {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)

  useEffect(() => {
    if (!mobileSearchOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileSearchOpen(false)
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [mobileSearchOpen])

  return (
    <header className="fixed top-0 left-0 right-0 z-40 w-full border-b bg-background">
      <div className="flex h-16 items-center gap-2 px-2 sm:gap-3 sm:px-4 md:pr-6">
        <Link href="/" className="flex shrink-0 items-center" aria-label="Anveshna home">
          <Image
            src="/loader.png"
            alt="Anveshna"
            width={1428}
            height={403}
            priority
            className="h-8 w-auto object-contain sm:h-9"
          />
        </Link>

        <div className="hidden min-w-0 flex-1 items-center justify-center px-4 md:flex">
          <SearchBox className="max-w-[40rem]" />
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-label={mobileSearchOpen ? "Close search" : "Open search"}
            aria-expanded={mobileSearchOpen}
            onClick={() => setMobileSearchOpen((open) => !open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card transition-colors hover:bg-accent md:hidden"
          >
            <Search className="h-5 w-5" />
          </button>
          <ThemeToggle />
        </div>
      </div>

      {mobileSearchOpen ? (
        <div className="bg-background px-3 pb-3 pt-2.5 md:hidden">
          <SearchBox
            autoFocus
            withActions={false}
            onNavigate={() => setMobileSearchOpen(false)}
            onEscape={() => setMobileSearchOpen(false)}
          />
        </div>
      ) : null}
    </header>
  )
}
