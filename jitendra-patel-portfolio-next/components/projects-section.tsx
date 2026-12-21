import { CookingPot, PenTool, MessageSquare, FileText, Video, Workflow, ArrowUpRight, Github } from "lucide-react"
import { projects } from "@/lib/data"

const icons = [FileText, Video, Workflow, CookingPot, PenTool, MessageSquare]
const labels = ["Brief workspace", "Streaming dashboard", "MCP workspace", "Order dashboard", "Shared canvas", "Chat workspace"]

function ProjectPreview({ index }: { index: number }) {
  const Icon = icons[index] || MessageSquare
  return <div className={`case-art case-art-${index}`} aria-hidden="true">
    <div className="case-window">
      <div className="case-bar"><span><i /><i /><i /></span><b>{labels[index]}</b></div>
      <div className="case-screen">
        <div className="case-icon"><Icon size={28} strokeWidth={1.5} /></div>
        <div className="case-graphic">
          {index === 1 || index === 3 ? <div className="case-bars">{[40, 65, 48, 82, 58, 92, 70, 88].map((h, i) => <i key={i} style={{ height: h + "%" }} />)}</div>
          : <><i /><i /><i /></>}
        </div>
      </div>
    </div>
  </div>
}

export default function ProjectsSection() {
  return <section id="projects" className="section work-section">
    <div className="shell">
      <div className="section-heading">
        <div><div className="eyebrow section-kicker">01 / Selected work</div><h2>Projects</h2></div>
        <p>Explore an interactive AI planning tool and selected public repositories.</p>
      </div>
      <div className="project-grid case-grid">
        {projects.map((project, index) => <article className="project-card" key={project.name}>
          <ProjectPreview index={index} />
          <div className="project-body">
            <div className="eyebrow case-category">{project.category}</div>
            <h3>{project.name}</h3>
            <p>{project.description}</p>
            <div className="tags">{project.techStack.map(tech => <span key={tech}>{tech}</span>)}</div>
            {project.appLink && <a className="case-source" href={project.appLink}>Launch studio <ArrowUpRight size={15} /></a>}
            {project.githubLink && <a className="case-source" href={project.githubLink} target="_blank" rel="noreferrer"><Github size={15} /> GitHub <ArrowUpRight size={14} /></a>}
            <details className="case-details">
              <summary>Project details <ArrowUpRight size={15} /></summary>
              <ul>{project.highlights.map(point => <li key={point}>{point}</li>)}</ul>
            </details>
          </div>
        </article>)}
      </div>
    </div>
  </section>
}
