import { z } from "zod"
import { briefSchema, guidedBrief, refineGuidedBrief } from "@/lib/brief"
import { generateGemini } from "@/lib/gemini"

const briefInputSchema = z.object({
  title: z.string().max(300), summary: z.string().max(3000), audience: z.string().max(1000),
  features: z.array(z.string().max(1000)).max(40), milestones: z.array(z.string().max(1000)).max(40),
  stack: z.array(z.string().max(1000)).max(40),
})
const inputSchema = z.object({
  idea: z.string().trim().min(12).max(1200),
  audience: z.string().trim().max(160).default(""),
  scope: z.enum(["Lean MVP", "Expanded"]).default("Lean MVP"),
  previous: briefInputSchema.optional(),
  feedback: z.string().trim().min(3).max(600).optional(),
})
const resultSchema = briefInputSchema.extend({
  features: z.array(z.string().min(1)).min(1).max(40),
  milestones: z.array(z.string().min(1)).min(1).max(40),
  stack: z.array(z.string().min(1)).min(1).max(40),
})

export async function POST(request: Request) {
  let body: unknown
  try { body = await request.json() } catch { return Response.json({ error: "Invalid request." }, { status: 400 }) }
  const input = inputSchema.safeParse(body)
  if (!input.success) return Response.json({ error: "Check the idea and brief fields." }, { status: 400 })
  const { idea, audience, scope, previous, feedback } = input.data
  if (process.env.GEMINI_API_KEY) {
    try {
      const output = await generateGemini(
        "Turn the supplied product idea into a practical software project brief. Suggest a concise title, summary, audience, concrete features, milestones and a suitable technology stack. Respect the requested scope. When a previous brief and feedback are provided, revise that brief according to the feedback while preserving relevant details.",
        JSON.stringify({ idea, audience, scope, previous, feedback }), briefSchema
      )
      const brief = resultSchema.parse(JSON.parse(output))
      return Response.json({ brief, mode: "ai" })
    } catch {
      // Keep the guided workspace available if Gemini cannot respond.
    }
  }
  return Response.json({ brief: previous && feedback ? refineGuidedBrief(previous, feedback) : guidedBrief(idea, audience, scope), mode: "guided" })
}
