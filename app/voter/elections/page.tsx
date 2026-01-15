"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { Election } from "@/lib/types"

export default function ElectionsPage() {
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

  const tabs = [
    { id: "active", label: "Active", elections: elections.filter((e) => e.status === "active") },
    { id: "completed", label: "Completed", elections: elections.filter((e) => e.status === "closed") },
    { id: "upcoming", label: "Upcoming", elections: elections.filter((e) => e.status === "draft") },
  ]

  const [activeTab, setActiveTab] = useState("active")
  const activeElections = tabs.find((t) => t.id === activeTab)?.elections || []

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground">Elections</h1>
        <p className="mt-2 text-muted-foreground">Browse and participate in all available elections</p>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex border-b border-border">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeTab === tab.id
                ? "border-b-2 border-b-primary text-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Elections List */}
      {loading ? (
        <Card className="p-8 text-center text-muted-foreground">Loading elections...</Card>
      ) : activeElections.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">No {activeTab} elections at this time.</Card>
      ) : (
        <div className="space-y-4">
          {activeElections.map((election) => (
            <Card key={election._id} className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-foreground">{election.title}</h3>
                  <p className="mt-2 text-muted-foreground">{election.description}</p>

                  <div className="mt-4 flex flex-wrap items-center gap-4">
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${
                        election.status === "active"
                          ? "bg-accent/20 text-accent"
                          : election.status === "closed"
                            ? "bg-muted/50 text-muted-foreground"
                            : "bg-primary/10 text-primary"
                      }`}
                    >
                      {election.status === "active"
                        ? "Active Now"
                        : election.status === "closed"
                          ? "Completed"
                          : "Coming Soon"}
                    </span>

                    <span className="text-sm text-muted-foreground">
                      {election.candidates?.length || 0} candidate
                      {(election.candidates?.length || 0) !== 1 ? "s" : ""}
                    </span>
                  </div>
                </div>

                <div className="ml-4 flex flex-col gap-2">
                  {election.status === "active" && (
                    <Link href={`/voter/elections/${election._id}`}>
                      <Button className="bg-primary text-primary-foreground hover:bg-primary/90">Vote Now</Button>
                    </Link>
                  )}
                  {(election.status === "closed" || election.status === "active") && (
                    <Link href={`/voter/results/${election._id}`}>
                      <Button variant="outline">View Results</Button>
                    </Link>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
