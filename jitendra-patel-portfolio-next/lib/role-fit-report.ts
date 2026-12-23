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

export function fitReport(matches: FitResult, mode: "ai" | "guided") {
  const summary = fitSummary(matches)
  const lines = [
    "# Role Fit Explorer",
    "",
    `Analysis: ${mode === "ai" ? "AI-assisted" : "Direct technology matching"}`,
    `Published evidence found for ${summary.supported} of ${summary.total} identified requirements.`,
    "",
    "## Requirements and evidence",
  ]
  for (const match of matches) {
    lines.push("", "### " + match.requirement)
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
