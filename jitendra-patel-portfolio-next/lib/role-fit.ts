import { experience, projects } from "@/lib/data"
import { z } from "zod"

export const evidence = [
  ...projects.map((p, i) => ({
    id: "project-" + i, title: p.name, kind: "Project",
    details: [p.description, ...p.highlights], technologies: p.techStack,
    link: p.appLink || p.githubLink || "",
  })),
  ...experience.map((e, i) => ({
    id: "experience-" + i, title: e.role + " at " + e.company, kind: "Experience",
    details: e.description, technologies: e.techUsed, link: "",
  })),
]

export const fitSchema = z.object({
  requirements: z.array(z.object({
    requirement: z.string().min(2).max(160),
    evidence: z.array(z.object({ id: z.string(), excerpt: z.string().min(3).max(300) })).max(3),
  })).max(20),
})

export const fitResponseSchema = {
  type: "object",
  properties: {
    requirements: { type: "array", items: {
      type: "object",
      properties: {
        requirement: { type: "string" },
        evidence: { type: "array", items: {
          type: "object",
          properties: { id: { type: "string" }, excerpt: { type: "string" } },
          required: ["id", "excerpt"],
        } },
      },
      required: ["requirement", "evidence"],
    } },
  },
  required: ["requirements"],
}

function verifiedExcerpt(item: typeof evidence[number], excerpt: string) {
  const query = excerpt.trim().toLowerCase()
  for (const source of [...item.details, ...item.technologies]) {
    const index = source.toLowerCase().indexOf(query)
    if (index >= 0) return source.slice(index, index + query.length)
  }
  return ""
}

export function resolveFit(raw: unknown, job: string) {
  const parsed = fitSchema.parse(raw)
  const seen = new Set<string>()
  return parsed.requirements.filter(({ requirement }) => {
    const key = requirement.trim().toLowerCase()
    if (!key || !job.toLowerCase().includes(key) || seen.has(key)) return false
    seen.add(key)
    return true
  }).map(({ requirement, evidence: refs }) => {
    const used = new Set<string>()
    const recognized = topics.filter(topic => phraseMatch(requirement, topic.terms))
    return {
      requirement: requirement.trim(),
      evidence: refs.flatMap(({ id, excerpt }) => {
        const item = evidence.find(e => e.id === id)
        const quote = item ? verifiedExcerpt(item, excerpt) : ""
        if (!item || !quote || used.has(id) ||
          recognized.some(topic => !phraseMatch(quote, topic.evidenceTerms || topic.terms))) return []
        used.add(id)
        return [{ ...item, excerpt: quote }]
      }),
    }
  })
}

// Each group describes phrases used in job descriptions and explicit portfolio evidence.
const topics: { terms: string[]; evidenceTerms?: string[] }[] = [
  { terms: ["React", "React.js"] }, { terms: ["Next.js", "NextJS"] },
  { terms: ["TypeScript"] }, { terms: ["JavaScript"] }, { terms: ["Node.js", "NodeJS"] },
  { terms: ["PostgreSQL", "Postgres"] }, { terms: ["MongoDB"] }, { terms: ["AWS"] },
  { terms: ["GraphQL"] }, { terms: ["REST APIs", "REST API", "REST"] }, { terms: ["Redis"] },
  { terms: ["Kafka"] }, { terms: ["Docker"] }, { terms: ["MCP"] }, { terms: ["Gemini"] },
  { terms: ["Express.js", "Express"] }, { terms: ["Python"] }, { terms: ["Java"] },
  { terms: ["Kubernetes"] }, { terms: [".NET"] }, { terms: ["C#"] }, { terms: ["Terraform"] },
  { terms: ["system design", "architecture"], evidenceTerms: ["architecture", "design and development"] },
  { terms: ["leadership", "leading teams"], evidenceTerms: ["Led the design", "Mentored engineers"] },
  { terms: ["mentoring", "mentorship"], evidenceTerms: ["Mentored engineers", "mentoring"] },
  { terms: ["microservices"], evidenceTerms: ["microservices"] },
  { terms: ["API optimization", "API performance"], evidenceTerms: ["Optimized database queries and REST endpoints", "Optimized REST and GraphQL endpoints"] },
]

function phraseMatch(text: string, phrases: string[]) {
  const matches = phrases.flatMap(phrase => {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    const match = new RegExp("(^|[^a-z0-9])(" + escaped + ")(?=$|[^a-z0-9])", "i").exec(text)
    return match ? [{ text: match[2], index: match.index + match[1].length }] : []
  })
  return matches.sort((a, b) => a.index - b.index || b.text.length - a.text.length)[0]
}

export function guidedFit(job: string) {
  return topics.flatMap(topic => {
    const match = phraseMatch(job, topic.terms)
    if (!match) return []
    const candidates = evidence.flatMap(item => {
      const terms = topic.evidenceTerms || topic.terms
      const source = [...item.details, ...item.technologies].find(text => phraseMatch(text, terms))
      return source ? [{ ...item, excerpt: source }] : []
    })
    return [{ index: match.index, requirement: match.text, evidence: candidates.slice(0, 3) }]
  }).sort((a, b) => a.index - b.index).slice(0, 20)
    .map(({ requirement, evidence: matches }) => ({ requirement, evidence: matches }))
}

export type FitResult = ReturnType<typeof guidedFit>
