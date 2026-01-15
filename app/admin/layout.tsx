import type React from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Admin Dashboard - Online Voting System",
  description: "Election administration and management",
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-sidebar text-sidebar-foreground">
        <div className="p-6">
          <h1 className="text-2xl font-bold">VotingHub</h1>
          <p className="text-sm text-sidebar-foreground/70">Admin Panel</p>
        </div>

        <nav className="space-y-1 px-3 py-4">
          <Link href="/admin/dashboard">
            <Button variant="ghost" className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent/20">
              Dashboard
            </Button>
          </Link>
          <Link href="/admin/elections">
            <Button variant="ghost" className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent/20">
              Elections
            </Button>
          </Link>
          <Link href="/admin/voters">
            <Button variant="ghost" className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent/20">
              Voter Management
            </Button>
          </Link>
          <Link href="/admin/results">
            <Button variant="ghost" className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent/20">
              Results
            </Button>
          </Link>
          <Link href="/admin/audit">
            <Button variant="ghost" className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent/20">
              Audit Logs
            </Button>
          </Link>
        </nav>

        <div className="border-t border-sidebar-border p-4">
          <Button variant="outline" className="w-full bg-transparent">
            Logout
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  )
}
