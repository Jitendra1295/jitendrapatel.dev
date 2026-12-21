export type Brief = {
  title: string
  summary: string
  audience: string
  features: string[]
  milestones: string[]
  stack: string[]
}

export const briefSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    title: { type: "string" }, summary: { type: "string" }, audience: { type: "string" },
    features: { type: "array", items: { type: "string" } },
    milestones: { type: "array", items: { type: "string" } },
    stack: { type: "array", items: { type: "string" } },
  },
  required: ["title", "summary", "audience", "features", "milestones", "stack"],
}

export function guidedBrief(idea: string, audience: string, scope: string): Brief {
  const topic = idea.toLowerCase()
  const isCommerce = /shop|store|commerce|order|retail/.test(topic)
  const isLearning = /learn|course|study|education|student/.test(topic)
  const isPlanning = /task|plan|project|schedule|productiv/.test(topic)
  const features = isCommerce
    ? ["Browse and search a product catalog", "Manage a cart and review orders", "Track order status"]
    : isLearning
      ? ["Browse learning material by topic", "Save progress and resume a lesson", "Review knowledge with short quizzes"]
      : isPlanning
        ? ["Create and organize tasks", "Set priorities and track progress", "Review work in a shared dashboard"]
        : ["Define the primary user workflow", "Create and manage the core records", "Show results in a searchable dashboard"]
  if (scope === "Expanded") features.push("Add reporting and collaborative workflows")
  return {
    title: isCommerce ? "Commerce platform" : isLearning ? "Learning platform" : isPlanning ? "Planning workspace" : "Product workspace",
    summary: idea,
    audience: audience || "People who need the core workflow described in the idea",
    features,
    milestones: ["Define user journeys and acceptance criteria", "Build the core interface and data model", "Connect the main workflows and test with users", ...(scope === "Expanded" ? ["Add reporting and collaboration"] : [])],
    stack: ["React / Next.js", "Node.js", "PostgreSQL"],
  }
}

export function refineGuidedBrief(brief: Brief, feedback: string): Brief {
  const text = feedback.trim()
  const isMilestone = /milestone|phase|release|timeline|deadline/i.test(text)
  const isStack = /stack|technology|database|framework/i.test(text)
  if (isMilestone) return { ...brief, milestones: [...brief.milestones, text] }
  if (isStack) return { ...brief, stack: [...brief.stack, text] }
  return { ...brief, features: [...brief.features, text] }
}
