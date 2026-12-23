import type { Metadata } from "next"
import "./globals.css"
import "./cases.css"
import "./assistant.css"
import "./studio.css"
import "./workspace.css"
import "./role-fit.css"
import { ThemeProvider } from "@/components/theme-provider"
import Navbar from "@/components/navbar"

export const metadata: Metadata = {
  title: "Jitendra Patel | Senior Full-Stack Engineer",
  description: "The portfolio of Jitendra Patel, a full-stack developer building thoughtful web applications with React, Next.js and Node.js.",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <a href="#main" className="skip-link">Skip to content</a>
          <Navbar />
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
