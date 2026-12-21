"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowUpRight, Send, Sparkles, X } from "lucide-react"

type Message = { role: "visitor" | "assistant"; text: string; mode?: "ai" | "guided" }
const suggestions = ["What are Jitendra’s strongest skills?", "Tell me about FoodFlow", "What is his recent experience?"]

export default function PortfolioAssistant() {
  const dialog = useRef<HTMLDialogElement>(null)
  const end = useRef<HTMLDivElement>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [question, setQuestion] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => { if (dialog.current?.open) end.current?.scrollIntoView({ block: "nearest" }) }, [messages, loading])

  async function ask(value: string) {
    const text = value.trim()
    if (!text || loading) return
    setMessages(prev => [...prev, { role: "visitor", text }])
    setQuestion("")
    setLoading(true)
    try {
      const response = await fetch("/api/assistant", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text }),
      })
      if (!response.ok) throw new Error("Request failed")
      const result = await response.json()
      setMessages(prev => [...prev, { role: "assistant", text: result.answer, mode: result.mode }])
    } catch {
      setMessages(prev => [...prev, { role: "assistant", text: "I couldn’t load an answer. Please try again." }])
    } finally { setLoading(false) }
  }

  return <>
    <button className="assistant-launch" type="button" onClick={() => dialog.current?.showModal()}>
      <Sparkles size={17} /> Ask portfolio
    </button>
    <dialog ref={dialog} className="assistant-dialog" aria-labelledby="assistant-title"
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}>
      <div className="assistant-panel">
        <header className="assistant-header">
          <div><div className="eyebrow">Portfolio assistant</div><h2 id="assistant-title">Ask about my work</h2></div>
          <button type="button" className="assistant-close" aria-label="Close assistant" onClick={() => dialog.current?.close()}><X size={20} /></button>
        </header>
        <div className="assistant-messages" aria-live="polite">
          <p className="assistant-intro">Explore Jitendra’s experience, skills and projects.</p>
          {messages.length === 0 && <div className="suggestions">{suggestions.map(s =>
            <button type="button" key={s} onClick={() => ask(s)}>{s} <ArrowUpRight size={14} /></button>
          )}</div>}
          {messages.map((m, i) => <div key={i} className={"assistant-message " + m.role}>
            {m.mode && <small>{m.mode === "ai" ? "AI answer" : "Portfolio guide"}</small>}
            {m.text}
          </div>)}
          {loading && <p className="assistant-intro">Looking that up…</p>}
          <div ref={end} />
        </div>
        <form className="assistant-form" onSubmit={event => { event.preventDefault(); void ask(question) }}>
          <input aria-label="Your question" placeholder="Ask a question…" value={question} maxLength={500}
            onChange={event => setQuestion(event.target.value)} />
          <button type="submit" aria-label="Send question" disabled={loading || !question.trim()}><Send size={18} /></button>
        </form>
      </div>
    </dialog>
  </>
}
