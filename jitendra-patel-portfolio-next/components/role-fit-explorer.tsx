"use client"

import { useRef, useState } from "react"
import { ArrowUpRight, Copy, Download, Sparkles } from "lucide-react"
import type { FitResult } from "@/lib/role-fit"
import { fitAlignmentSummary, fitNarrative, fitReport, fitSummary, roleExamples } from "@/lib/role-fit-report"

type Result = { matches: FitResult; mode: "ai" | "guided"; roleOverview: string }
type Evidence = FitResult[number]["evidence"][number]

export default function RoleFitExplorer() {
  const [job, setJob] = useState("")
  const [result, setResult] = useState<Result | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [filter, setFilter] = useState<"all" | "matched" | "gaps">("all")
  const [exportNotice, setExportNotice] = useState("")
  const resultsRef = useRef<HTMLDivElement>(null)

  async function analyze(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (loading || job.trim().length < 20) return
    setLoading(true)
    setError("")
    setResult(null)
    setFilter("all")
    setExportNotice("")
    if (job.length > 6000) {
      setError("This description is " + job.length.toLocaleString() + " characters. Shorten it to 6,000 characters or fewer.")
      setLoading(false)
      return
    }
    try {
      const response = await fetch("/api/role-fit", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ job: job.trim() }),
      })
      if (!response.ok) throw new Error("Analysis failed")
      setResult(await response.json())
      requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }))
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
  const summary = fitSummary(result?.matches || [])
  const nonSoftwareRole = /\b(chef|cook|culinary|food service|waiter|waitress)\b/i.test(job)
  const hasRequirements = Boolean(result?.matches.length && !nonSoftwareRole)
  const visible = (result?.matches || []).filter(match => filter === "all" ||
    (filter === "matched" ? match.evidence.length > 0 : match.evidence.length === 0))

  async function copyReport() {
    if (!result) return
    try {
      await navigator.clipboard.writeText(fitReport(result.matches, result.mode, result.roleOverview))
      setExportNotice("Report copied.")
    } catch { setExportNotice("Clipboard unavailable. Download the report instead.") }
  }

  function downloadReport() {
    if (!result) return
    const url = URL.createObjectURL(new Blob([fitReport(result.matches, result.mode, result.roleOverview)], { type: "text/markdown;charset=utf-8" }))
    const link = document.createElement("a")
    link.href = url
    link.download = "role-fit-report.md"
    link.click()
    URL.revokeObjectURL(url)
    setExportNotice("Report downloaded.")
  }

  return <main id="main" className="shell fit-page">
    <a className="studio-back" href="/">← Back to portfolio</a>
    <header className="studio-heading">
      <div className="eyebrow">Portfolio tools / Role fit</div>
      <h1>Role Fit Explorer</h1>
      <p>Explore how a role maps to Jitendra’s published projects and experience.</p>
    </header>
    <form className="studio-card studio-form" onSubmit={analyze}>
      <label htmlFor="job-description">Job description</label>
      <div className="fit-examples" aria-label="Example job descriptions">
        <span>Try an example</span>
        {roleExamples.map(example => <button type="button" key={example.name} disabled={loading}
          onClick={() => { setJob(example.description); setResult(null); setError(""); setExportNotice("") }}>{example.name}</button>)}
      </div>
      <textarea id="job-description" rows={8} minLength={20} required disabled={loading} value={job}
        aria-describedby="job-description-count job-description-error"
        onChange={event => {
          const value = event.target.value
          setJob(value)
          setResult(null)
          setError(value.length > 6000 ? "This description is " + value.length.toLocaleString() + " characters. Shorten it to 6,000 characters or fewer." : "")
        }}
        placeholder="Paste the role responsibilities and technical requirements here…" />
      <div className="fit-input-meta">
        <span id="job-description-count">{job.length.toLocaleString()} / 6,000 characters</span>
        {error && <span id="job-description-error" role="alert">{error}</span>}
      </div>
      <p className="studio-note">When Gemini is configured, the description is sent to it for analysis. Avoid including personal information.</p>
      <button className="action primary-action" disabled={loading || job.trim().length < 20 || job.length > 6000}>
        <Sparkles size={17} /> {loading ? "Analyzing…" : "Analyze role fit"}
      </button>
    </form>
    <div ref={resultsRef} aria-live="polite" className="fit-results-anchor">
      {result && <div className="fit-results">
        <p className="studio-note">{result.mode === "ai" ? "AI-assisted analysis" : "Basic keyword matching was used"} · Based on portfolio evidence</p>
        <section className="studio-card fit-summary">
          <h2>Job description summary</h2>
          <p>{result.roleOverview}</p>
          {result.mode === "guided" && <p className="studio-note">Excerpt from the submitted description.</p>}
          <h3>Portfolio alignment</h3>
            {!hasRequirements ? <p>I couldn’t identify technical requirements I can compare with this portfolio. Try a software role. This isn’t a confirmed mismatch.</p> :
            <p>{fitAlignmentSummary(result.matches)}</p>}
          {hasRequirements && <p>{fitNarrative(result.matches)}</p>}
        </section>
        {hasRequirements && <>
        <section className="studio-card fit-summary">
          <h2>Evidence coverage</h2>
          <div className="fit-stats">
            <div><strong>{summary.supported}</strong><span>Supported</span></div>
            <div><strong>{summary.gaps}</strong><span>Evidence gaps</span></div>
            <div><strong>{summary.total}</strong><span>Identified requirements</span></div>
          </div>
          <p className="studio-note">Counts cover identified requirements only. Extraction can omit requirements during basic keyword matching.</p>
          <div className="fit-export">
            <button type="button" onClick={copyReport}><Copy size={16} /> Copy report</button>
            <button type="button" onClick={downloadReport}><Download size={16} /> Download Markdown</button>
          </div>
          <span className="studio-note" role="status">{exportNotice}</span>
        </section>
        <section className="studio-card">
          <h2>Requirement evidence</h2>
          <div className="fit-examples" aria-label="Filter requirements">
            {(["all", "matched", "gaps"] as const).map(value => <button type="button" key={value}
              aria-pressed={filter === value} onClick={() => setFilter(value)}>{value === "all" ? "All" : value === "matched" ? "Supported" : "Gaps"}</button>)}
          </div>
          {visible.length ? visible.map(match =>
            <div className="fit-row" key={match.requirement}>
              <strong>{match.requirement}</strong>
              {match.importance !== "unspecified" && <span className={"fit-importance " + match.importance}>{match.importance === "required" ? "Required" : "Nice to have"}</span>}
              {match.evidence.length ? match.evidence.map(item => <details className="fit-evidence" key={item.id}>
                <summary>{item.title} · {item.kind}</summary>
                <p>Supporting excerpt</p>
                <blockquote className="fit-quote">{item.excerpt}</blockquote>
                <p>{item.technologies.join(" · ")}</p>
                {item.link && <a className="case-source" href={item.link}>Explore project <ArrowUpRight size={15} /></a>}
              </details>) : <p>No published supporting evidence found.</p>}
            </div>
          ) : <p>No requirements in this view.</p>}
        </section>
        <section className="studio-card">
          <h2>Relevant experience</h2>
          {experience.length ? experience.map(item => <div className="fit-row" key={item.id}>
            <strong>{item.title}</strong><p>{item.excerpt}</p>
          </div>) : <p>No matching experience entries found.</p>}
        </section>
        <section className="studio-card">
          <h2>Projects to explore</h2>
          {projects.length ? projects.map(item => <div className="fit-row" key={item.id}>
            <strong>{item.title}</strong><p>{item.excerpt}</p>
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
            <p>{item.excerpt}</p>
          </div>) : <p>No evidence-based talking points available yet.</p>}
        </section>
        </>}
      </div>}
    </div>
  </main>
}
