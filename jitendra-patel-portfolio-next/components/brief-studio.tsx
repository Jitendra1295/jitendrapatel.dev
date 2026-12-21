"use client"

import { useEffect, useState } from "react"
import { ArrowDownToLine, ArrowLeft, Check, Clipboard, FileText, History, Plus, RotateCcw, Sparkles, Trash2, Pencil, X } from "lucide-react"
import type { Brief } from "@/lib/brief"

type Mode = "ai" | "guided"
type Revision = { brief: Brief; done: number[]; date: string }
type Project = {
  id: string; idea: string; audience: string; scope: string; brief: Brief; mode: Mode
  updated: string; done: number[]; history: Revision[]
}
type Workspace = { projects: Project[]; activeId: string | null }
const storageKey = "project-brief-studio-v1"
const empty: Workspace = { projects: [], activeId: null }
const examples = [
  ["Meal planner", "A meal planning app that helps busy families organize weekly recipes and grocery lists."],
  ["Study platform", "A collaborative study platform with courses, quizzes and progress tracking."],
  ["Task planner", "A task planner for small teams with shared boards and due dates."],
]

function validBrief(value: unknown): value is Brief {
  if (!value || typeof value !== "object") return false
  const b = value as Brief
  return [b.title, b.summary, b.audience].every(x => typeof x === "string") &&
    [b.features, b.milestones, b.stack].every(x => Array.isArray(x) && x.every(y => typeof y === "string"))
}
function markdown(brief: Brief, done: number[]) {
  return `# ${brief.title}\n\n${brief.summary}\n\nAudience: ${brief.audience}\n\n## Features\n${brief.features.map(x => "- " + x).join("\n")}\n\n## Milestones\n${brief.milestones.map((x, i) => `- [${done.includes(i) ? "x" : " "}] ${x}`).join("\n")}\n\n## Suggested stack\n${brief.stack.map(x => "- " + x).join("\n")}\n`
}
function download(text: string, type: string, filename: string) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function BriefStudio() {
  const [workspace, setWorkspace] = useState<Workspace>(empty)
  const [ready, setReady] = useState(false)
  const [storageError, setStorageError] = useState("")
  const [idea, setIdea] = useState("")
  const [audience, setAudience] = useState("")
  const [scope, setScope] = useState("Lean MVP")
  const [feedback, setFeedback] = useState("")
  const [draft, setDraft] = useState<Brief | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [copied, setCopied] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const active = workspace.projects.find(p => p.id === workspace.activeId)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey)
      if (raw) {
        const saved = JSON.parse(raw) as Workspace
        if (Array.isArray(saved.projects)) {
          const projects = saved.projects.filter(p => p && typeof p.id === "string" && validBrief(p.brief) && Array.isArray(p.done) && Array.isArray(p.history))
          setWorkspace({ projects, activeId: projects.some(p => p.id === saved.activeId) ? saved.activeId : null })
        }
      }
    } catch { setStorageError("Saved workspace could not be loaded.") }
    setReady(true)
  }, [])
  useEffect(() => {
    if (!ready) return
    try { localStorage.setItem(storageKey, JSON.stringify(workspace)); setStorageError("") }
    catch { setStorageError("Changes could not be saved in this browser. Export your brief to keep a copy.") }
  }, [workspace, ready])

  function update(id: string, fn: (p: Project) => Project) {
    setWorkspace(w => ({ ...w, projects: w.projects.map(p => p.id === id ? { ...fn(p), updated: new Date().toISOString() } : p) }))
  }
  function select(id: string | null) {
    setWorkspace(w => ({ ...w, activeId: id }))
    setDraft(null); setFeedback(""); setError(""); setShowHistory(false); setCopied(false)
    if (!id) { setIdea(""); setAudience(""); setScope("Lean MVP") }
  }
  async function generate(refine = false) {
    if (loading || (!refine && idea.trim().length < 12) || (refine && (!active || feedback.trim().length < 3))) return
    setLoading(true); setError("")
    const current = active
    try {
      const response = await fetch("/api/brief", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(refine && current
          ? { idea: current.idea, audience: current.audience, scope: current.scope, previous: current.brief, feedback }
          : { idea, audience, scope }),
      })
      const result = await response.json()
      if (!response.ok || !validBrief(result.brief)) throw new Error("Generation failed")
      const brief: Brief = result.brief
      const mode: Mode = result.mode === "ai" ? "ai" : "guided"
      const date = new Date().toISOString()
      if (refine && current) {
        update(current.id, p => ({ ...p, brief, mode, done: [], history: [{ brief: p.brief, done: p.done, date }, ...p.history].slice(0, 5) }))
        setFeedback(""); setShowHistory(false)
      } else {
        const project: Project = { id: crypto.randomUUID(), idea, audience, scope, brief, mode, updated: date, done: [], history: [] }
        setWorkspace(w => ({ projects: [project, ...w.projects], activeId: project.id }))
      }
    } catch { setError("Couldn’t generate a brief. Please try again.") }
    finally { setLoading(false) }
  }
  function remove() {
    if (!active || !window.confirm("Delete this saved brief?")) return
    setWorkspace(w => ({ projects: w.projects.filter(p => p.id !== active.id), activeId: null }))
    setDraft(null); setError(""); setFeedback("")
  }
  function saveDraft() {
    if (!active || !draft || !draft.title.trim()) return
    const next = { ...draft, title: draft.title.trim() }
    update(active.id, p => ({ ...p, brief: next, done: [],
      history: [{ brief: p.brief, done: p.done, date: new Date().toISOString() }, ...p.history].slice(0, 5) }))
    setDraft(null)
  }
  async function copyBrief() {
    if (!active) return
    try {
      await navigator.clipboard.writeText(markdown(active.brief, active.done))
      setCopied(true); window.setTimeout(() => setCopied(false), 2500)
    } catch { setError("Clipboard unavailable. Use the Markdown download instead.") }
  }
  function restore(revision: Revision) {
    if (!active) return
    update(active.id, p => ({ ...p, brief: revision.brief, done: revision.done,
      history: [{ brief: p.brief, done: p.done, date: new Date().toISOString() }, ...p.history.filter(r => r.date !== revision.date)].slice(0, 5) }))
    setShowHistory(false); setDraft(null)
  }

  return <main id="main" className="studio-page shell">
    <a className="studio-back" href="/#projects"><ArrowLeft size={16} /> Back to projects</a>
    <div className="studio-heading">
      <div className="eyebrow"><Sparkles size={15} /> Planning workspace</div>
      <h1>Project Brief Studio</h1>
      <p>Create, refine and track product plans in one workspace.</p>
    </div>
    {storageError && <p role="alert" className="studio-alert">{storageError}</p>}
    <div className="workspace-grid">
      <aside className="workspace-sidebar">
        <button type="button" className="action primary-action new-brief" onClick={() => select(null)} disabled={loading}><Plus size={17} /> New brief</button>
        <div className="eyebrow">Saved briefs <span>{workspace.projects.length}</span></div>
        <div className="saved-list">
          {workspace.projects.map(p => <button type="button" key={p.id} className={active?.id === p.id ? "selected" : ""} onClick={() => select(p.id)} disabled={loading}>
            <FileText size={16} /><span>{p.brief.title}</span>
          </button>)}
          {ready && workspace.projects.length === 0 && <p>No saved briefs yet.</p>}
        </div>
        <p className="workspace-local">Saved in this browser.</p>
      </aside>
      <div className="workspace-main">
        {!active ? <form className="studio-card studio-form" onSubmit={e => { e.preventDefault(); void generate() }}>
          <div className="eyebrow">New workspace</div><h2>Describe your idea</h2>
          <label htmlFor="idea">Product idea</label>
          <textarea id="idea" value={idea} onChange={e => setIdea(e.target.value)} minLength={12} maxLength={1200} required rows={5} placeholder="What would you like to build?" />
          <div className="studio-examples"><span>Try an example</span>{examples.map(([label, value]) =>
            <button key={label} type="button" onClick={() => setIdea(value)}>{label}</button>)}</div>
          <label htmlFor="audience">Target audience <span>(optional)</span></label>
          <input id="audience" value={audience} onChange={e => setAudience(e.target.value)} maxLength={160} placeholder="e.g. small teams" />
          <label htmlFor="scope">Scope</label>
          <select id="scope" value={scope} onChange={e => setScope(e.target.value)}><option>Lean MVP</option><option>Expanded</option></select>
          <button className="action primary-action" type="submit" disabled={loading || idea.trim().length < 12}><Sparkles size={17} /> {loading ? "Generating…" : "Generate brief"}</button>
          <p className="studio-note">AI generation uses Gemini. Guided templates work locally if Gemini is unavailable.</p>
        </form> : <>
          <section className="studio-card studio-result">
            <div className="studio-result-top">
              <span className="eyebrow">{active.mode === "ai" ? "AI generated" : "Guided template"} · {active.scope}</span>
              <div className="studio-tools">
                <button type="button" title="Edit brief" aria-label="Edit brief" onClick={() => setDraft(structuredClone(active.brief))} disabled={!!draft || loading}><Pencil size={16} /></button>
                <button type="button" title="Copy Markdown" aria-label="Copy Markdown" onClick={copyBrief}>{copied ? <Check size={16} /> : <Clipboard size={16} />}</button>
                <button type="button" title="Download Markdown" aria-label="Download Markdown" onClick={() => download(markdown(active.brief, active.done), "text/markdown", "project-brief.md")}><ArrowDownToLine size={16} /></button>
                <button type="button" title="Delete brief" aria-label="Delete brief" onClick={remove} disabled={loading}><Trash2 size={16} /></button>
              </div>
            </div>
            {draft ? <div className="studio-form edit-form">
              <label>Title<input value={draft.title} maxLength={300} onChange={e => setDraft({ ...draft, title: e.target.value })} /></label>
              <label>Summary<textarea value={draft.summary} maxLength={3000} rows={3} onChange={e => setDraft({ ...draft, summary: e.target.value })} /></label>
              <label>Audience<input value={draft.audience} maxLength={1000} onChange={e => setDraft({ ...draft, audience: e.target.value })} /></label>
              {(["features", "milestones", "stack"] as const).map(key => <label key={key} className="capitalize">{key} (one per line)
                <textarea rows={4} value={draft[key].join("\n")} onChange={e => setDraft({ ...draft, [key]: e.target.value.split("\n").slice(0, 40) })} />
              </label>)}
              <div className="edit-actions"><button className="action primary-action" type="button" onClick={saveDraft} disabled={!draft.title.trim()}>Save changes</button>
                <button className="action secondary-action" type="button" onClick={() => setDraft(null)}><X size={15} /> Cancel</button></div>
            </div> : <>
              <h2 className="brief-title">{active.brief.title}</h2><p>{active.brief.summary}</p>
              <h3>Audience</h3><p>{active.brief.audience}</p>
              <h3>Features</h3><ul>{active.brief.features.map((x, i) => <li key={i}>{x}</li>)}</ul>
              <div className="milestone-heading"><h3>Milestones</h3><span>{active.done.length} / {active.brief.milestones.length} complete</span></div>
              <div className="progress-track"><div style={{ width: (active.brief.milestones.length ? active.done.length / active.brief.milestones.length * 100 : 0) + "%" }} /></div>
              <div className="milestone-list">{active.brief.milestones.map((x, i) => <label key={i} className={active.done.includes(i) ? "done" : ""}>
                <input type="checkbox" checked={active.done.includes(i)} onChange={() => update(active.id, p => ({ ...p, done: p.done.includes(i) ? p.done.filter(n => n !== i) : [...p.done, i] }))} />{x}
              </label>)}</div>
              <h3>Suggested stack</h3><div className="tags">{active.brief.stack.map((x, i) => <span key={i}>{x}</span>)}</div>
            </>}
          </section>
          {!draft && <section className="studio-card refine-card">
            <div className="eyebrow"><Sparkles size={14} /> Iteration</div><h2>Refine this brief</h2>
            <form className="studio-form" onSubmit={e => { e.preventDefault(); void generate(true) }}>
              <label htmlFor="feedback">What should change?</label>
              <textarea id="feedback" value={feedback} onChange={e => setFeedback(e.target.value)} rows={3} maxLength={600} placeholder="e.g. Add an offline mode or split delivery into phases" />
              <button className="action primary-action" type="submit" disabled={loading || feedback.trim().length < 3}>{loading ? "Refining…" : "Refine brief"}</button>
              <p className="studio-note">Guided mode adds your feedback as a requirement. AI mode revises the brief.</p>
            </form>
          </section>}
          {active.history.length > 0 && <section className="studio-card history-card">
            <button type="button" className="history-toggle" onClick={() => setShowHistory(!showHistory)}><History size={17} /> Version history ({active.history.length})</button>
            {showHistory && active.history.map((revision, i) => <div className="revision-row" key={revision.date + i}>
              <span>{revision.brief.title} · {new Date(revision.date).toLocaleDateString()}</span>
              <button type="button" onClick={() => restore(revision)}><RotateCcw size={14} /> Restore</button>
            </div>)}
          </section>}
        </>}
        {error && <p role="alert" className="studio-alert">{error}</p>}
      </div>
    </div>
  </main>
}
