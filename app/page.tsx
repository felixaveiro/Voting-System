"use client"
import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <h1 className="text-2xl font-bold text-primary">VotingHub</h1>
          <div className="flex gap-4">
            <Link href="/auth/login">
              <Button variant="outline">Log In</Button>
            </Link>
            <Link href="/auth/register">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90">Register</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="border-b border-border bg-gradient-to-b from-card to-background px-6 py-20">
          <div className="mx-auto max-w-4xl text-center">
            <h2 className="text-5xl font-bold text-foreground">Secure & Transparent Voting</h2>
            <p className="mt-6 text-xl text-muted-foreground">
              Participate in democratic elections with confidence. End-to-end encrypted, tamper-proof, and fully
              auditable.
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <Link href="/auth/login">
                <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
                  Log In
                </Button>
              </Link>
              <Link href="/auth/register">
                <Button size="lg" variant="outline">
                  Register Now
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="px-6 py-20">
          <div className="mx-auto max-w-6xl">
            <h3 className="mb-12 text-center text-3xl font-bold text-foreground">Why VotingHub?</h3>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              <Card className="p-6">
                <div className="text-2xl font-bold text-primary">🔒</div>
                <h4 className="mt-4 font-semibold text-foreground">Secure & Encrypted</h4>
                <p className="mt-2 text-sm text-muted-foreground">
                  End-to-end encryption ensures your vote remains private and secure throughout the process.
                </p>
              </Card>

              <Card className="p-6">
                <div className="text-2xl font-bold text-primary">📊</div>
                <h4 className="mt-4 font-semibold text-foreground">Transparent Results</h4>
                <p className="mt-2 text-sm text-muted-foreground">
                  Real-time vote counting with complete audit trails for full transparency and accountability.
                </p>
              </Card>

              <Card className="p-6">
                <div className="text-2xl font-bold text-primary">✓</div>
                <h4 className="mt-4 font-semibold text-foreground">One Vote Per Person</h4>
                <p className="mt-2 text-sm text-muted-foreground">
                  Multi-factor authentication and secure voter verification guarantee electoral integrity.
                </p>
              </Card>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-8 text-center text-sm text-muted-foreground">
        <p>© 2026 VotingHub. Secure elections for democratic organizations.</p>
      </footer>
    </div>
  )
}
