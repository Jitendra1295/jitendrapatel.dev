import type { FitResult } from "@/lib/role-fit"

export const roleExamples = [
  {
    name: "Senior full-stack",
    description: "Senior Full-Stack Engineer. Build React and Next.js applications with TypeScript, Node.js and PostgreSQL. Experience with REST APIs, AWS and mentoring engineers is desirable.",
  },
  {
    name: "Backend engineer",
    description: "Backend Engineer. Build Node.js services and GraphQL APIs. Work with PostgreSQL, Redis, Kafka and Docker. Experience with Kubernetes is a plus.",
  },
  {
    name: "AI product engineer",
    description: "AI Product Engineer. Build React and TypeScript interfaces, integrate Gemini APIs and MCP, and develop Node.js services with PostgreSQL.",
  },
]

export function fitSummary(matches: FitResult) {
  const supported = matches.filter(match => match.evidence.length > 0).length
  return { total: matches.length, supported, gaps: matches.length - supported }
}

export function fitAlignmentSummary(matches: FitResult) {
  const summary = fitSummary(matches)
  const requiredGaps = matches.filter(match => match.importance === "required" && !match.evidence.length)
  const preferredGaps = matches.filter(match => match.importance === "preferred" && !match.evidence.length)
  const parts = ["Evidence found for " + summary.supported + " of " + summary.total + " identified requirements."]
  if (requiredGaps.length) parts.push("Required evidence not found: " + requiredGaps.map(match => match.requirement).join(", ") + ".")
  if (preferredGaps.length) parts.push("Preferred evidence not found: " + preferredGaps.map(match => match.requirement).join(", ") + ".")
  if (!requiredGaps.length && !preferredGaps.length && summary.gaps > 0) {
    parts.push("Evidence not found: " + matches.filter(match => !match.evidence.length).map(match => match.requirement).join(", ") + ".")
  }
  return parts.join(" ")
}

export function guidedOverview(job: string) {
  const text = job.replace(/\s+/g, " ").trim()
  const sentences = text.match(/.*?[.!?](?=\s|$)|.+$/g) || [text]
  return sentences.slice(0, 2).join(" ").trim().slice(0, 500)
}

export function fitNarrative(matches: FitResult) {
  const supported = matches.filter(match => match.evidence.length).map(match => match.requirement)
  const gaps = matches.filter(match => !match.evidence.length).map(match => match.requirement)
  const projects = new Map<string, { title: string; count: number }>()
  for (const match of matches) {
    for (const item of match.evidence.filter(item => item.kind === "Project")) {
      projects.set(item.id, { title: item.title, count: (projects.get(item.id)?.count || 0) + 1 })
    }
  }
  const recommended = [...projects.values()].sort((a, b) => b.count - a.count).slice(0, 3).map(p => p.title)
  const sentences = []
  if (supported.length) sentences.push("Jitendra’s documented work provides evidence for " + supported.slice(0, 4).join(", ") + ".")
  if (recommended.length) sentences.push("Relevant projects to explore include " + recommended.join(", ") + ".")
  if (gaps.length) sentences.push("The available evidence does not establish " + gaps.slice(0, 4).join(", ") + (gaps.length > 4 ? " and other listed requirements" : "") + ".")
  if (!matches.length) sentences.push("No recognizable requirements were identified. Try adding specific responsibilities or technologies.")
  return sentences.join(" ")
}

export function fitReport(matches: FitResult, mode: "ai" | "guided", overview: string) {
  const lines = [
    "# Role Fit Explorer",
    "",
    `Analysis: ${mode === "ai" ? "AI-assisted analysis" : "Basic keyword matching was used"}`,
    "",
    "## Job description summary",
    overview,
    "",
    "## Portfolio alignment",
    fitAlignmentSummary(matches),
    fitNarrative(matches),
    "",
    "## Requirements and evidence",
  ]
  for (const match of matches) {
    const importance = match.importance === "required" ? "Required" : match.importance === "preferred" ? "Nice to have" : ""
    lines.push("", "### " + match.requirement + (importance ? " · " + importance : ""))
    if (!match.evidence.length) lines.push("No published supporting evidence found.")
    for (const item of match.evidence) {
      lines.push("- " + item.title + " (" + item.kind + ")")
      lines.push("  - Evidence: “" + item.excerpt + "”")
      if (item.link) lines.push("  - " + item.link)
    }
  }
  lines.push("", "Extraction may omit requirements. These counts describe identified requirements only.")
  return lines.join("\n")
}
