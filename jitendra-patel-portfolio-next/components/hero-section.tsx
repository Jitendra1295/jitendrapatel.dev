import Image from "next/image"
import { ArrowDownRight, ArrowUpRight, Download } from "lucide-react"
import { personalInfo } from "@/lib/data"

export default function HeroSection() {
  return (
    <section id="top" className="hero">
      <div className="shell hero-grid">
        <div className="hero-copy">
          <div className="eyebrow"><span className="status-dot" /> {personalInfo.name} / {personalInfo.tagline}</div>
          <h1>Building digital<br className="desktop-break" /> products, <em>end to end.</em></h1>
          <p>Senior full-stack engineer with 7 years of experience building web applications, cloud services and AI-powered products.</p>
          <div className="hero-actions">
            <a className="action primary-action" href="#projects">Explore my work <ArrowUpRight size={18} /></a>
            <a className="action secondary-action" href={personalInfo.resumeLink} download><Download size={17} /> Resume</a>
          </div>
        </div>
        <div className="portrait-wrap">
          <div className="portrait-frame">
            <div className="portrait-grid" aria-hidden="true" />
            <Image src="/profileImage.png" alt="Jitendra Patel" width={500} height={500} priority className="portrait-image" />
            <span className="portrait-index">FIG. 01 / PORTRAIT</span>
            <span className="portrait-corner" aria-hidden="true"><ArrowDownRight size={20} /></span>
          </div>
        </div>
      </div>
      <div className="shell stack-strip">
        <span className="strip-label">Core stack</span>
        <div className="strip-items">{["React.js", "Next.js", "TypeScript", "Node.js", "AWS", "MCP", "AI Integration"].map(item => <span key={item}>{item}</span>)}</div>
      </div>
    </section>
  )
}
