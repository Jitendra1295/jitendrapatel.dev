import type { Metadata } from "next"
import RoleFitExplorer from "@/components/role-fit-explorer"
import Footer from "@/components/footer"

export const metadata: Metadata = {
  title: "Role Fit Explorer | Jitendra Patel",
  description: "Match a job description to published projects and professional experience.",
}

export default function RoleFitPage() {
  return <><RoleFitExplorer /><Footer /></>
}
