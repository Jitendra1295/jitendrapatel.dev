import { Github, Linkedin, Mail } from "lucide-react"

export const personalInfo = {
  name: "Jitendra Patel",
  tagline: "Senior Full-Stack Engineer",
  bio: "Senior Full-Stack Engineer with 7 years of experience building web applications using the MERN stack, Next.js and TypeScript.",
  photo: "/profileImage.png",
  resumeLink: "/Jitendra_Patel_Full_Stack_React_Node.pdf",
  contactEmail: "pateljitendra055@gmail.com",
  socialLinks: [
    { name: "GitHub", url: "https://github.com/Jitendra1295", icon: Github },
    { name: "LinkedIn", url: "https://www.linkedin.com/in/jitendra-patel-637362a5", icon: Linkedin },
    { name: "Email", url: "mailto:pateljitendra055@gmail.com", icon: Mail },
  ],
}

export const skills = {
  languages: ["TypeScript", "JavaScript", "Python (basic)"],
  frontend: ["React.js", "Next.js", "Redux Toolkit", "Vite", "Tailwind CSS", "Material UI", "HTML5", "CSS3"],
  backend: ["Node.js", "Express.js", "NestJS", "REST APIs", "GraphQL", "Microservices"],
  databases: ["MongoDB", "PostgreSQL", "MySQL", "DynamoDB", "Redis"],
  aws: ["Lambda", "EC2", "S3", "API Gateway", "Cognito", "CloudWatch", "SQS"],
  integrations: ["Generative AI", "MCP", "Stripe", "Google Maps API"],
  "AI-assisted development": ["Codex"],
  "AI engineering": ["Prompt Engineering", "LLM Integration", "MCP"],
  testing: ["Playwright", "Jest", "Postman"],
  tools: ["Git", "Docker", "GitHub Actions", "Jest", "Postman", "Swagger", "Agile/Scrum"],
}

type Project = {
  name: string
  category: string
  description: string
  highlights: string[]
  techStack: string[]
  liveLink: string
  githubLink: string
  image: string
  appLink?: string
}

export const projects: Project[] = [
  {
    name: "Role Fit Explorer",
    category: "AI-assisted portfolio analysis",
    description: "A tool that compares job descriptions with documented project and experience evidence.",
    techStack: ["Next.js", "TypeScript", "Gemini API"],
    highlights: [
      "Used Codex for AI-assisted development of a Role Fit tool, reviewing changes and validating them with TypeScript checks and production builds.",
      "Added Playwright end-to-end tests for empty input, over-limit input and role analysis results.",
    ],
    liveLink: "", githubLink: "https://github.com/Jitendra1295/jitendrapatel.dev", image: "", appLink: "/role-fit",
  },
  {
    name: "Project Brief Studio",
    category: "AI-assisted product planning",
    description: "An interactive tool that turns product ideas into structured briefs with features, milestones and a suggested technology stack.",
    techStack: ["Next.js", "TypeScript", "Gemini API", "Zod"],
    highlights: ["Generates structured briefs with an optional AI connection and a local guided mode.", "Supports scope selection, example ideas, and Markdown copy and download."],
    liveLink: "", githubLink: "", image: "", appLink: "/studio",
  },
  {
    name: "StreamLab",
    category: "Node.js streaming and file management",
    description: "A local learning dashboard for live Node.js memory metrics, streamed uploads up to 1 GiB and HTTP byte-range video playback.",
    techStack: ["Node.js", "React", "Vite", "HTTP streaming", "JSON"],
    highlights: ["Visualized RSS, V8 heap, external memory and array buffers with a buffer allocation and release lab.", "Added upload progress and cancellation, searchable file metadata, downloads and video controls.", "Implemented byte-range playback with 206 Partial Content and 416 Range Not Satisfiable responses.", "Persisted file metadata locally as JSON. Playback depends on browser codec support."],
    liveLink: "", githubLink: "https://github.com/Jitendra1295/stream-lab", image: "",
  },
  {
    name: "MCP Server",
    category: "AI assistant and MCP integration",
    description: "A three-service learning app connecting a React dashboard, an Express API and an MCP server. It exposes tools for checking app health and asking AI questions through OpenRouter.",
    techStack: ["MCP", "React", "Vite", "Express.js", "OpenRouter"],
    highlights: ["Exposed check_app_health and ask_question through MCP, with local stdio and HTTP transports.", "Centralized response guidance for clear Markdown, factual answers, error handling and source attribution.", "Connected the dashboard and MCP tools to the App API."],
    liveLink: "", githubLink: "https://github.com/Jitendra1295/mcp", image: "",
  },
  {
    name: "FoodFlow",
    category: "Event-driven food delivery",
    description: "A food delivery MVP connecting customers, restaurants and delivery partners through a React frontend and four Node.js services.",
    techStack: ["React", "Node.js", "PostgreSQL", "Kafka", "Docker"],
    highlights: ["Used a transactional outbox and Kafka events to coordinate order readiness and delivery.", "A local benchmark delivered 1,000 orders with zero failures at concurrency 20. This is a development benchmark."],
    liveLink: "", githubLink: "https://github.com/Jitendra1295/foodflow", image: "",
  },
  {
    name: "Collaborative Whiteboard",
    category: "Real-time collaboration",
    description: "A shared whiteboard for drawing and editing text together in real time, with rooms for collaborators.",
    techStack: ["Next.js", "Node.js", "Socket.IO", "MongoDB"],
    highlights: ["Synchronized drawing and text updates across room participants with Socket.IO.", "Used MongoDB to store application data."],
    liveLink: "", githubLink: "https://github.com/Jitendra1295/Real-Time-Collaborative-Whiteboard", image: "",
  },
  {
    name: "Easy-Talk",
    category: "Real-time messaging",
    description: "A real-time chat application for private conversations and group messaging.",
    techStack: ["React", "Node.js", "Socket.IO", "MongoDB"],
    highlights: ["Built real-time messaging for individual and group conversations.", "Included presence indicators and message history."],
    liveLink: "", githubLink: "https://github.com/Jitendra1295/Easy-Talk", image: "",
  },
]

export const experience = [
  {
    company: "Growexx",
    role: "Senior Software Engineer",
    duration: "Dec 2025 – Sep 2026",
    description: [
      "Led the design and development of a multi-tenant regulatory intelligence platform, owning architecture and end-to-end delivery.",
      "Automated tenant onboarding, reducing provisioning time from days to under an hour.",
      "Built an MCP server for AI clients, subscription plan and credit management tools, and Stripe payment integration.",
    ],
    techUsed: ["React.js", "Node.js", "MCP", "Stripe", "MongoDB"],
  },
  {
    company: "Kanhasoft",
    role: "Senior Software Engineer",
    duration: "Aug 2024 – Nov 2025",
    description: [
      "Created reusable React and Next.js components in TypeScript and managed application state with Redux Toolkit.",
      "Built Node.js microservices with AWS Lambda and DynamoDB.",
      "Optimized REST and GraphQL endpoints, reducing response payload sizes by 15%.",
      "Mentored engineers and interns and coordinated API changes with distributed teams.",
    ],
    techUsed: ["React.js", "Next.js", "TypeScript", "AWS Lambda", "DynamoDB", "GraphQL"],
  },
  {
    company: "Smarsh Infotech",
    role: "Software Engineer",
    duration: "Jan 2023 – Aug 2024",
    description: [
      "Optimized database queries and REST endpoints, cutting API response times by 30%.",
      "Refactored shared React components in a TypeScript monorepo and helped design five features.",
    ],
    techUsed: ["React.js", "TypeScript", "REST APIs"],
  },
  {
    company: "Greycell Labs Inc",
    role: "Full Stack Developer",
    duration: "Jul 2019 – Jan 2023",
    description: [
      "Delivered 10+ features using React and Spring Boot and wrote MongoDB aggregation pipelines.",
      "Integrated five third-party APIs and automated asset processing with serverless functions.",
    ],
    techUsed: ["React.js", "Spring Boot", "MongoDB", "AWS"],
  },
]

export const education = [
  { degree: "Master of Computer Application (MCA)", institution: "Gujarat University, Ahmedabad", year: "Jul 2019" },
  { degree: "Bachelor of Computer Application (BCA)", institution: "Veer Narmad South Gujarat University, Surat", year: "May 2015" },
]

export const certifications: { name: string; issuer: string; year: string }[] = []
export const testimonials: { quote: string; author: string; title: string }[] = []
export const blogPosts: { title: string; link: string; date: string }[] = []
