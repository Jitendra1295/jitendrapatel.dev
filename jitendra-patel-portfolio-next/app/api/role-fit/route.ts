import { evidence, fitResponseSchema, fitSchema, guidedFit, resolveFit } from "@/lib/role-fit"
import { guidedOverview } from "@/lib/role-fit-report"
import { generateGemini } from "@/lib/gemini"

const WINDOW_MS = 10 * 60 * 1000
const REQUEST_LIMIT = 10
const requests = new Map<string, { count: number; resetAt: number }>()

function checkRateLimit(request: Request) {
  const address = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
  const now = Date.now()
  for (const [key, value] of requests) if (value.resetAt <= now) requests.delete(key)
  const current = requests.get(address)
  if (!current || current.resetAt <= now) {
    requests.set(address, { count: 1, resetAt: now + WINDOW_MS })
    return { allowed: true, retryAfter: 0 }
  }
  if (current.count >= REQUEST_LIMIT) return { allowed: false, retryAfter: Math.ceil((current.resetAt - now) / 1000) }
  current.count += 1
  return { allowed: true, retryAfter: 0 }
}

export async function POST(request: Request) {
  const limit = checkRateLimit(request)
  if (!limit.allowed) {
    return Response.json({ error: "Too many requests. Try again later." }, {
      status: 429,
      headers: { "Retry-After": String(limit.retryAfter) },
    })
  }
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
        "Summarize only the responsibilities and preferences explicitly stated in the supplied job description in one or two concise sentences under 500 characters. Preserve the distinction between required and preferred skills. Do not infer duties from the job title. Return this as roleOverview. Extract up to 20 distinct technical and leadership requirements as exact short quotes from the job description. Label each importance required only when the job explicitly says required, mandatory, must-have, or minimum. Label preferred for preferred, desirable, bonus, optional, nice-to-have, or plus. Otherwise label unspecified. For each, select up to 3 relevant portfolio evidence entries. Return each entry's id and an exact supporting excerpt from its details or technologies. Use an empty evidence list when no excerpt supports the requirement.",
        JSON.stringify({ job: description, evidence: evidence.map(({ id, title, details, technologies }) => ({ id, title, details, technologies })) }),
        fitResponseSchema
      )
      const parsed = fitSchema.parse(JSON.parse(raw))
      const matches = resolveFit(parsed, description)
      return Response.json({ matches, roleOverview: parsed.roleOverview, mode: "ai" })
    } catch {
      // Fall back to direct technology matching.
    }
  }
  return Response.json({ matches: guidedFit(description), roleOverview: guidedOverview(description), mode: "guided" })
}
