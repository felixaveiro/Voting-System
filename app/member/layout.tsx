import type React from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Member - VotingHub",
  description: "Voter dashboard and election voting",
}

export default function MemberLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card">
        <div className="flex items-center justify-between px-6 py-4">
          <Link href="/member/dashboard" className="text-2xl font-bold text-primary">
            VotingHub
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/member/dashboard">
              <Button variant="ghost">Dashboard</Button>
            </Link>
            <Link href="/member/elections">
              <Button variant="ghost">Elections</Button>
            </Link>
            <Link href="/member/results">
              <Button variant="ghost">Results</Button>
            </Link>
            <Link href="/auth/login">
              <Button variant="outline">Logout</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto py-8">{children}</main>
    </div>
  )
}
