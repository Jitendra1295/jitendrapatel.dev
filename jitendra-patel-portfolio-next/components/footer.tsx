import { personalInfo } from "@/lib/data"
import { ArrowUp } from "lucide-react"

export default function Footer() {
  return <footer className="site-footer"><div className="shell footer-inner">
    <span>© {new Date().getFullYear()} {personalInfo.name}</span>
    <div>{personalInfo.socialLinks.filter(link => link.name !== "Email").map(link => <a key={link.name} href={link.url} target="_blank" rel="noreferrer">{link.name}</a>)}</div>
    <a href="#top">Back to top <ArrowUp size={15} /></a>
  </div></footer>
}
