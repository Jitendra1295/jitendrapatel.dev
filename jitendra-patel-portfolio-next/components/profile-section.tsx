import { education, experience, skills } from "@/lib/data"

export default function ProfileSection() {
  return <>
    <section id="about" className="section profile-section">
      <div className="shell profile-grid">
        <div><div className="eyebrow section-kicker">02 / Profile</div><h2>About me</h2></div>
        <div className="profile-content">
          <p className="lead">I’m a senior full-stack engineer working across web, cloud and AI integrations.</p>
          <p>I have 7 years of experience building applications with React, Next.js, Node.js and TypeScript. My work spans multi-tenant platforms, AWS microservices, API optimization and generative AI integrations.</p>
          <div className="skill-groups">
            {Object.entries(skills).map(([group, items]) => <div key={group}>
              <h3>{group}</h3><div className="tags">{items.map(item => <span key={item}>{item}</span>)}</div>
            </div>)}
          </div>
        </div>
      </div>
    </section>
    <section id="experience" className="section experience-section">
      <div className="shell profile-grid">
        <div><div className="eyebrow section-kicker">03 / Career</div><h2>Experience</h2></div>
        <div className="timeline">
          {experience.map(job => <article className="timeline-item" key={job.company}>
            <div className="date-label">{job.duration}</div>
            <h3>{job.role}</h3><p className="company">{job.company}</p>
            <ul>{job.description.map(line => <li key={line}>{line}</li>)}</ul>
            <div className="tags">{job.techUsed.map(tech => <span key={tech}>{tech}</span>)}</div>
          </article>)}
          <div id="education" className="education-block"><h3>Education</h3>
            {education.map(item => <p key={item.degree}><strong>{item.degree}</strong><br />{item.institution} · {item.year}</p>)}
          </div>
        </div>
      </div>
    </section>
  </>
}
