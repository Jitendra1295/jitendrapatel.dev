"use client"

import { useState } from "react"
import { ArrowUpRight, Sparkles } from "lucide-react"
import type { FitResult } from "@/lib/role-fit"

type Result = { matches: FitResult; mode: "ai" | "guided" }
type Evidence = FitResult[number]["evidence"][number]

export default function RoleFitExplorer() {
  const [job, setJob] = useState("")
  const [result, setResult] = useState<Result | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function analyze(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (loading || job.trim().length < 20) return
    setLoading(true)
    setError("")
    setResult(null)
    try {
      const response = await fetch("/api/role-fit", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ job: job.trim() }),
      })
      if (!response.ok) throw new Error("Analysis failed")
      setResult(await response.json())
    } catch {
      setError("Could not analyze the description. Please try again.")
    } finally { setLoading(false) }
  }

  const ranked = new Map<string, { item: Evidence; count: number }>()
  for (const match of result?.matches || []) {
    for (const item of match.evidence) {
      ranked.set(item.id, { item, count: (ranked.get(item.id)?.count || 0) + 1 })
    }
  }
  const evidence = [...ranked.values()].sort((a, b) => b.count - a.count).map(entry => entry.item)
  const projects = evidence.filter(item => item.kind === "Project")
  const experience = evidence.filter(item => item.kind === "Experience")
  const gaps = result?.matches.filter(match => !match.evidence.length) || []

  return <main id="main" className="shell fit-page">
    <a className="studio-back" href="/">← Back to portfolio</a>
    <header className="studio-heading">
      <div className="eyebrow">Portfolio tools / Role fit</div>
      <h1>Role Fit Explorer</h1>
      <p>Explore how a role maps to Jitendra’s published projects and experience.</p>
    </header>
    <form className="studio-card studio-form" onSubmit={analyze}>
      <label htmlFor="job-description">Job description</label>
      <textarea id="job-description" rows={8} minLength={20} maxLength={6000} required disabled={loading} value={job}
        onChange={event => { setJob(event.target.value); setResult(null); setError("") }}
        placeholder="Paste the role responsibilities and technical requirements here…" />
      <p className="studio-note">When Gemini is configured, the description is sent to it for analysis. Avoid including personal information.</p>
      <button className="action primary-action" disabled={loading || job.trim().length < 20}>
        <Sparkles size={17} /> {loading ? "Analyzing…" : "Analyze role fit"}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
    <div aria-live="polite">
      {result && <div className="fit-results">
        <p className="studio-note">{result.mode === "ai" ? "AI-assisted analysis" : "Direct technology matching"} · Based on published portfolio content</p>
        <section className="studio-card">
          <h2>Skill matches</h2>
          {result.matches.filter(match => match.evidence.length).length ? result.matches.filter(match => match.evidence.length).map(match =>
            <div className="fit-row" key={match.requirement}>
              <strong>{match.requirement}</strong>
              <p>{match.evidence.map(item => item.title).join(" · ")}</p>
            </div>
          ) : <p>No supporting evidence found for the identified requirements.</p>}
        </section>
        <section className="studio-card">
          <h2>Relevant experience</h2>
          {experience.length ? experience.map(item => <div className="fit-row" key={item.id}>
            <strong>{item.title}</strong><p>{item.details[0]}</p>
          </div>) : <p>No matching experience entries found.</p>}
        </section>
        <section className="studio-card">
          <h2>Projects to explore</h2>
          {projects.length ? projects.map(item => <div className="fit-row" key={item.id}>
            <strong>{item.title}</strong><p>{item.details[0]}</p>
            {item.link && <a className="case-source" href={item.link}>Explore project <ArrowUpRight size={15} /></a>}
          </div>) : <p>No matching projects found.</p>}
        </section>
        <section className="studio-card">
          <h2>Evidence gaps</h2>
          {gaps.length ? <ul>{gaps.map(match => <li key={match.requirement}>{match.requirement}</li>)}</ul>
            : <p>{result.matches.length ? "No gaps identified among the extracted requirements." : "No recognizable requirements found. Try including specific technologies."}</p>}
          <p className="studio-note">A gap means the portfolio does not show supporting evidence for that requirement.</p>
        </section>
        <section className="studio-card">
          <h2>Interview talking points</h2>
          {evidence.length ? evidence.slice(0, 5).map(item => <div className="fit-row" key={item.id}>
            <strong>Discuss {item.title}</strong>
            <p>{item.details[1] || item.details[0]}</p>
          </div>) : <p>No evidence-based talking points available yet.</p>}
        </section>
      </div>}
    </div>
  </main>
}
