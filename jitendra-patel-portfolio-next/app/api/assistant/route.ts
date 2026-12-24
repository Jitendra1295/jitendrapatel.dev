import { education, experience, personalInfo, projects, skills } from "@/lib/data"
import { assistantPortfolioContext, findClientProject } from "@/lib/assistant-profile"
import { generateGemini } from "@/lib/gemini"

function guidedAnswer(question: string) {
  const q = question.toLowerCase()
  const client = findClientProject(question)
  if (client) return `${client.name} is a client project. ${client.overview}\n\nJitendra’s contributions:\n${client.contributions.map(item => "- " + item).join("\n")}\n\nTechnologies: ${client.technologies.join(", ")}\nWebsite: ${client.website}`
  const project = projects.find(p => q.includes(p.name.toLowerCase()) ||
    (p.name === "Collaborative Whiteboard" && q.includes("whiteboard")) ||
    (p.name === "Easy-Talk" && q.includes("easy talk")))
  if (project) return `${project.name} — ${project.description} Stack: ${project.techStack.join(", ")}.${project.githubLink ? " GitHub: " + project.githubLink : ""}${project.appLink ? " Open the studio at " + project.appLink : ""}`
  if (/project|portfolio|github|built|work sample/.test(q)) return projects.map(p => `${p.name}: ${p.category}. ${p.description}`).join("\n\n")
  if (/skill|stack|technolog|language|aws|react|node/.test(q)) return Object.entries(skills).map(([group, items]) => `${group}: ${items.join(", ")}`).join("\n")
  if (/experience|career|company|role|job|work/.test(q)) return experience.map(e => `${e.role} at ${e.company} (${e.duration}). ${e.description[0]}`).join("\n\n")
  if (/education|degree|university|study/.test(q)) return education.map(e => `${e.degree}, ${e.institution} (${e.year})`).join("\n")
  if (/contact|email|reach|linkedin|hire/.test(q)) return `You can contact Jitendra at ${personalInfo.contactEmail} or connect on LinkedIn: ${personalInfo.socialLinks.find(l => l.name === "LinkedIn")?.url}.`
  return `${personalInfo.bio} Ask me about projects, skills, experience, education or contact details.`
}

export async function POST(request: Request) {
  let question: unknown
  try { question = (await request.json()).question } catch { return Response.json({ error: "Invalid request." }, { status: 400 }) }
  if (typeof question !== "string" || !question.trim() || question.length > 500)
    return Response.json({ error: "Enter a question of up to 500 characters." }, { status: 400 })
  if (process.env.GEMINI_API_KEY) {
    try {
      const answer = await generateGemini(
        "You are Jitendra Patel's portfolio assistant. Answer briefly using only the supplied facts. Client projects are separate from public portfolio projects. When asked about a client, describe only the documented contributions and include its website when useful. If a fact is missing, say so. Do not invent links or experience.",
        `Portfolio facts: ${JSON.stringify(assistantPortfolioContext)}\nVisitor question: ${question.trim()}`
      )
      return Response.json({ answer, mode: "ai" })
    } catch {
      // Keep the portfolio usable when Gemini is unavailable.
    }
  }
  return Response.json({ answer: guidedAnswer(question.trim()), mode: "guided" })
}
