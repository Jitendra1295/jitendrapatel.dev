import "server-only"
import { education, experience, personalInfo, projects, skills } from "@/lib/data"

// Professional reference for the assistant. Client projects are intentionally
// separate from the projects displayed on the portfolio pages.
export const clientProjects = [
  {
    name: "Sherlocq",
    aliases: ["sherlocq", "sherloc"],
    website: "https://sherlocq.com/",
    category: "AI-powered regulatory intelligence",
    overview: "A regulatory research platform that provides source-cited answers for institutions.",
    technologies: ["React.js", "Node.js", "Express.js", "MongoDB", "Redis", "Python service integration"],
    contributions: [
      "Integrated an in-house language model into a regulatory research platform covering 30+ jurisdictions.",
      "Built a React chat interface and routed requests through Node.js to a Python answer service.",
      "Added conversation history, PDF report generation and email delivery.",
      "Integrated individual and bulk OpenSanctions checks with adjustable match thresholds and Redis caching.",
    ],
    contributionSource: "Jitendra's full-stack resume",
  },
  {
    name: "BidClips",
    aliases: ["bidclips", "bid clips"],
    website: "https://www.bidclips.com/",
    category: "Home service management",
    overview: "A platform for service businesses to manage customer communication, bookings, estimates and payments.",
    technologies: ["React.js", "Redux", "Spring Boot", "MongoDB", "AWS Lambda", "S3", "Google Maps API"],
    contributions: [
      "Owned delivery of service request, quoting, scheduling and job management features.",
      "Created JSON schemas for services and rendered request forms with React JSON Schema Form.",
      "Built scheduling tools for managing availability and selecting time slots.",
      "Implemented quoting and job workflows that reduced quote turnaround time by about 20%.",
      "Integrated third-party APIs and Beamer, and implemented image processing with AWS Lambda and S3.",
    ],
    contributionSource: "Jitendra's full-stack resume",
  },
  {
    name: "IEQmax",
    aliases: ["ieqmax", "ieq max"],
    website: "https://www.ieqmax.com/platform",
    category: "Healthcare facility monitoring",
    overview: "An indoor environmental monitoring platform with sensor data, analytics dashboards and notifications.",
    technologies: ["React.js", "Node.js", "Amazon Cognito", "DynamoDB", "PostgreSQL"],
    contributions: [
      "Developed healthcare facility dashboards tracking 15+ metrics across air quality, water safety and hygiene.",
      "Wrote PostgreSQL queries for reporting.",
    ],
    contributionSource: "Jitendra's full-stack resume",
  },
]

export const assistantPortfolioContext = {
  profile: { name: personalInfo.name, role: personalInfo.tagline, bio: personalInfo.bio },
  skills,
  experience,
  education,
  projects: projects.map(({ name, category, description, techStack, highlights, githubLink, appLink }) =>
    ({ name, category, description, techStack, highlights, githubLink, appLink })),
  clientProjects,
  additionalResumeProjects: [
    {
      name: "Senior Care Love",
      technologies: ["Next.js", "Node.js", "OAuth", "Stripe"],
      contributions: ["Built a senior care referral platform with role-based access, billing and application workflows."],
    },
  ],
  contact: { email: personalInfo.contactEmail, links: personalInfo.socialLinks.map(({ name, url }) => ({ name, url })) },
}

export function findClientProject(question: string) {
  const normalized = question.toLowerCase()
  return clientProjects.find(project => project.aliases.some(alias =>
    new RegExp(`\\b${alias}\\b`, "i").test(normalized)))
}
