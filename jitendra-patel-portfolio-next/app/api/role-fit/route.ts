import { evidence, fitResponseSchema, guidedFit, resolveFit } from "@/lib/role-fit"
import { generateGemini } from "@/lib/gemini"

export async function POST(request: Request) {
  let job: unknown
  try { job = (await request.json()).job } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 })
  }
  if (typeof job !== "string" || job.trim().length < 20 || job.length > 6000)
    return Response.json({ error: "Enter a job description between 20 and 6,000 characters." }, { status: 400 })
  const description = job.trim()
  if (process.env.GEMINI_API_KEY) {
    try {
      const raw = await generateGemini(
        "Extract up to 20 distinct technical and leadership requirements as exact short quotes from the job description. For each, select up to 3 relevant portfolio evidence entries. Return each entry's id and an exact supporting excerpt from its details or technologies. Use an empty evidence list when no excerpt supports the requirement.",
        JSON.stringify({ job: description, evidence: evidence.map(({ id, title, details, technologies }) => ({ id, title, details, technologies })) }),
        fitResponseSchema
      )
      const matches = resolveFit(JSON.parse(raw), description)
      if (matches.length) return Response.json({ matches, mode: "ai" })
    } catch {
      // Fall back to direct technology matching.
    }
  }
  return Response.json({ matches: guidedFit(description), mode: "guided" })
}
