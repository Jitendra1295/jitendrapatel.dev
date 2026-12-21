"use client"

import { useState } from "react"
import { ArrowUpRight, Check, Copy } from "lucide-react"
import { personalInfo } from "@/lib/data"

export default function ContactSection() {
  const [copied, setCopied] = useState(false)
  const [copyFailed, setCopyFailed] = useState(false)
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(personalInfo.contactEmail)
      setCopied(true)
      setCopyFailed(false)
      window.setTimeout(() => setCopied(false), 2500)
    } catch {
      setCopyFailed(true)
    }
  }
  return <section id="contact" className="contact-section">
    <div className="shell contact-inner">
      <div><div className="eyebrow">04 / Contact</div><h2>Have a project in mind?</h2>
        <p>For opportunities, collaborations, or a conversation, drop me a line.</p>
      </div>
      <div className="contact-actions">
        <a className="action contact-email" href={"mailto:" + personalInfo.contactEmail}>Email me <ArrowUpRight size={18} /></a>
        <button className="copy-button" type="button" onClick={copyEmail} aria-label="Copy email address">{copied ? <Check size={18} /> : <Copy size={18} />}</button>
        <span role="status" className="copy-status">{copied ? "Email copied" : copyFailed ? personalInfo.contactEmail : ""}</span>
      </div>
    </div>
  </section>
}
