"use client"

import { useState } from "react"
import { ArrowUpRight, Menu, X } from "lucide-react"
import { ModeToggle } from "@/components/mode-toggle"

const links = [
  { label: "Work", href: "/#projects" },
  { label: "About", href: "/#about" },
  { label: "Experience", href: "/#experience" },
  { label: "Role fit", href: "/role-fit" },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  return (
    <header className="site-header">
      <div className="shell nav-inner">
        <a href="/#top" className="brand" onClick={() => setOpen(false)} aria-label="Jitendra Patel, home">
          <span className="brand-mark">JP<span>.</span></span>
          <span className="brand-name">Jitendra Patel</span>
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}
        </nav>
        <div className="nav-actions">
          <ModeToggle />
          <a className="nav-contact" href="/#contact">Let’s talk <ArrowUpRight size={16} /></a>
          <button className="menu-button" type="button" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {open && <nav id="mobile-nav" className="mobile-nav shell" aria-label="Mobile navigation">
        {[...links, { label: "Let’s talk", href: "/#contact" }].map(link =>
          <a key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</a>
        )}
      </nav>}
    </header>
  )
}
