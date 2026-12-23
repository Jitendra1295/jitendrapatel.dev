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
    evidenceIds: z.array(z.string()).max(3),
  })).max(12),
})

export const fitResponseSchema = {
  type: "object",
  properties: {
    requirements: { type: "array", items: {
      type: "object",
      properties: {
        requirement: { type: "string" },
        evidenceIds: { type: "array", items: { type: "string" } },
      },
      required: ["requirement", "evidenceIds"],
    } },
  },
  required: ["requirements"],
}

export function resolveFit(raw: unknown, job: string) {
  const parsed = fitSchema.parse(raw)
  const seen = new Set<string>()
  return parsed.requirements.filter(({ requirement }) => {
    const key = requirement.trim().toLowerCase()
    if (!key || !job.toLowerCase().includes(key) || seen.has(key)) return false
    seen.add(key)
    return true
  }).map(({ requirement, evidenceIds }) => ({
    requirement: requirement.trim(),
    evidence: [...new Set(evidenceIds)].flatMap(id => {
      const item = evidence.find(e => e.id === id)
      return item ? [item] : []
    }),
  }))
}

export function guidedFit(job: string) {
  const aliases = [
    ["React", "React.js"], ["Next.js", "Next.js"], ["TypeScript", "TypeScript"],
    ["Node.js", "Node.js"], ["PostgreSQL", "PostgreSQL"], ["MongoDB", "MongoDB"],
    ["AWS", "AWS"], ["GraphQL", "GraphQL"], ["REST", "REST"],
    ["Redis", "Redis"], ["Kafka", "Kafka"], ["Docker", "Docker"],
    ["MCP", "MCP"], ["Gemini", "Gemini"], ["Express", "Express"],
    ["Python", "Python"], ["Java", "Java"], ["Kubernetes", "Kubernetes"],
    [".NET", ".NET"], ["C#", "C#"], ["Terraform", "Terraform"],
  ]
  const lower = job.toLowerCase()
  return aliases.flatMap(([label, term]) => {
    const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    const index = lower.search(new RegExp("(^|[^a-z0-9])" + escaped + "(?=$|[^a-z0-9])", "i"))
    if (index < 0) return []
    const start = index + (/^[^a-z0-9]/i.test(lower.slice(index)) && lower.slice(index, index + 1) !== label[0].toLowerCase() ? 1 : 0)
    const termPattern = new RegExp("(^|[^a-z0-9])" + term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?=$|[^a-z0-9])", "i")
    const items = evidence.filter(e => [...e.technologies, ...e.details].some(t => termPattern.test(t)))
    return [{ requirement: job.slice(start, start + label.length), evidence: items.slice(0, 3) }]
  }).slice(0, 12)
}

export type FitResult = ReturnType<typeof guidedFit>
