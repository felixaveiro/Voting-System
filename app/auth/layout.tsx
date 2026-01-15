import type React from "react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Authentication - VotingHub",
  description: "Voter registration and login",
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen bg-background">
      {/* Left side - Branding */}
      <div className="hidden w-1/2 bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        <div>
          <h1 className="text-4xl font-bold">VotingHub</h1>
          <p className="mt-2 text-primary-foreground/80">Secure Elections Platform</p>
        </div>
        <div className="space-y-4">
          <p className="text-sm">🔒 End-to-end encryption</p>
          <p className="text-sm">📊 Transparent results</p>
          <p className="text-sm">✓ Democratic integrity</p>
          <p className="text-sm text-primary-foreground/60 mt-8">
            © 2026 VotingHub. Trusted by organizations worldwide.
          </p>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="flex w-full flex-col items-center justify-center lg:w-1/2">
        <div className="w-full max-w-md px-6">{children}</div>
      </div>
    </div>
  )
}
