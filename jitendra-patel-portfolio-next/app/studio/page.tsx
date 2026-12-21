import type { Metadata } from "next"
import BriefStudio from "@/components/brief-studio"
import Footer from "@/components/footer"

export const metadata: Metadata = { title: "Project Brief Studio | Jitendra Patel", description: "Generate a structured software project brief from a product idea." }

export default function StudioPage() {
  return <><BriefStudio /><Footer /></>
}
