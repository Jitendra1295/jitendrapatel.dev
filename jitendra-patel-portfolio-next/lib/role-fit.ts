import { experience, projects } from "@/lib/data"
import { z } from "zod"

// Professional projects available to Role Fit Explorer.
const professionalProjects = [
  {
    title: "Sherlocq",
    details: [
      "Built a regulatory intelligence platform with an AI chat interface and a Python service integration.",
      "Used React and Node.js to route questions to the service and added conversation history, PDF reports and email delivery.",
    ],
    technologies: ["React", "Node.js", "Express.js", "MongoDB", "Redis", "Python", "Generative AI"],
  },
  {
    title: "BidClips",
    details: [
      "Owned delivery of a home service platform covering service requests, quoting, scheduling and job management.",
      "Built React and Redux workflows with Spring Boot services, AWS Lambda and Google Maps integration.",
    ],
    technologies: ["React", "Redux", "Spring Boot", "AWS", "Google Maps API"],
  },
  {
    title: "IQmax",
    details: [
      "Developed healthcare facility dashboards tracking real-time air quality, water safety and hygiene metrics.",
      "Built React and Node.js features and wrote PostgreSQL queries for reporting.",
    ],
    technologies: ["React", "Node.js", "DynamoDB", "PostgreSQL"],
  },
]

export const evidence = [
  ...professionalProjects.map((p, i) => ({
    id: "professional-" + i, title: p.title, kind: "Project",
    details: p.details, technologies: p.technologies, link: "",
  })),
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
  roleOverview: z.string().min(10).max(500),
  requirements: z.array(z.object({
    requirement: z.string().min(2).max(160),
    importance: z.enum(["required", "preferred", "unspecified"]),
    evidence: z.array(z.object({ id: z.string(), excerpt: z.string().min(3).max(300) })).max(3),
  })).max(20),
})

export const fitResponseSchema = {
  type: "object",
  properties: {
    roleOverview: { type: "string" },
    requirements: { type: "array", items: {
      type: "object",
      properties: {
        requirement: { type: "string" },
        importance: { type: "string", enum: ["required", "preferred", "unspecified"] },
        evidence: { type: "array", items: {
          type: "object",
          properties: { id: { type: "string" }, excerpt: { type: "string" } },
          required: ["id", "excerpt"],
        } },
      },
      required: ["requirement", "importance", "evidence"],
    } },
  },
  required: ["roleOverview", "requirements"],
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
  }).map(({ requirement, importance, evidence: refs }) => {
    const used = new Set<string>()
    const recognized = topics.filter(topic => phraseMatch(requirement, topic.terms))
    const matches = refs.flatMap(({ id, excerpt }) => {
        const item = evidence.find(e => e.id === id)
        const quote = item ? verifiedExcerpt(item, excerpt) : ""
        if (!item || !quote || used.has(id) ||
          recognized.some(topic => !phraseMatch(quote, topic.evidenceTerms || topic.terms))) return []
        used.add(id)
        return [{ ...item, excerpt: quote }]
      })
    // Recover explicit matches the model overlooked for a single known topic.
    const direct = recognized.length === 1 ? guidedFit(requirement) : []
    return {
      requirement: requirement.trim(),
      importance,
      evidence: matches.length ? matches : direct.length === 1 ? direct[0].evidence : [],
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
  { terms: ["Kubernetes", "K8s"] }, { terms: [".NET"] }, { terms: ["C#"] }, { terms: ["Terraform"] },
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
    const sentenceStart = Math.max(job.lastIndexOf(".", match.index), job.lastIndexOf("!", match.index), job.lastIndexOf("?", match.index)) + 1
    const sentenceEndCandidates = [job.indexOf(".", match.index), job.indexOf("!", match.index), job.indexOf("?", match.index)].filter(index => index >= 0)
    const sentenceEnd = sentenceEndCandidates.length ? Math.min(...sentenceEndCandidates) : job.length
    const sentence = job.slice(sentenceStart, sentenceEnd).toLowerCase()
    const importance: "required" | "preferred" | "unspecified" = /\b(preferred|desirable|bonus|optional|nice[- ]to[- ]have|plus)\b/.test(sentence)
      ? "preferred" : /\b(required|mandatory|must[- ]have|minimum)\b/.test(sentence) ? "required" : "unspecified"
    return [{ index: match.index, requirement: match.text, importance, evidence: candidates.slice(0, 3) }]
  }).sort((a, b) => a.index - b.index).slice(0, 20)
    .map(({ requirement, importance, evidence: matches }) => ({ requirement, importance, evidence: matches }))
}

export type FitResult = ReturnType<typeof guidedFit>
