"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { Election } from "@/lib/types"

export default function VoterDashboard() {
  const [elections, setElections] = useState<Election[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchElections = async () => {
      try {
        const response = await fetch("/api/elections/active")
        if (response.ok) {
          const data = await response.json()
          setElections(data.elections || [])
        }
      } catch (error) {
        console.error("Failed to fetch elections:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchElections()
  }, [])

  const activeElections = elections.filter((e) => e.status === "active")
  const upcomingElections = elections.filter((e) => e.status === "draft")

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground">Welcome, Voter</h1>
        <p className="mt-2 text-muted-foreground">Participate in secure, transparent elections</p>
      </div>

      {/* Active Elections */}
      <section className="mb-12">
        <h2 className="mb-4 text-2xl font-bold text-foreground">Active Elections</h2>
        {loading ? (
          <Card className="p-8 text-center text-muted-foreground">Loading...</Card>
        ) : activeElections.length === 0 ? (
          <Card className="p-8 text-center text-muted-foreground">No active elections at this time.</Card>
        ) : (
          <div className="space-y-4">
            {activeElections.map((election) => (
              <Card key={election._id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-foreground">{election.title}</h3>
                    <p className="mt-2 text-muted-foreground">{election.description}</p>
                    <div className="mt-4 flex items-center gap-4">
                      <span className="inline-block rounded-full bg-accent/20 px-3 py-1 text-sm font-semibold text-accent">
                        Active Now
                      </span>
                      <span className="text-sm text-muted-foreground">
                        Candidates: {election.candidates?.length || 0}
                      </span>
                    </div>
                  </div>
                  <Link href={`/voter/elections/${election._id}`}>
                    <Button className="bg-primary text-primary-foreground hover:bg-primary/90">Vote Now</Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Upcoming Elections */}
      {upcomingElections.length > 0 && (
        <section>
          <h2 className="mb-4 text-2xl font-bold text-foreground">Upcoming Elections</h2>
          <div className="space-y-4">
            {upcomingElections.map((election) => (
              <Card key={election._id} className="p-6 opacity-75">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-semibold text-foreground">{election.title}</h3>
                    <p className="mt-2 text-muted-foreground">{election.description}</p>
                    <span className="mt-4 inline-block rounded-full bg-muted/50 px-3 py-1 text-sm text-muted-foreground">
                      Coming Soon
                    </span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
