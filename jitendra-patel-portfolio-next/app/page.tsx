import HeroSection from "@/components/hero-section"
import ProjectsSection from "@/components/projects-section"
import ProfileSection from "@/components/profile-section"
import ContactSection from "@/components/contact-section"
import Footer from "@/components/footer"
import PortfolioAssistant from "@/components/portfolio-assistant"

export default function Home() {
  return <>
    <main id="main">
      <HeroSection />
      <ProjectsSection />
      <ProfileSection />
      <ContactSection />
    </main>
    <Footer />
    <PortfolioAssistant />
  </>
}
