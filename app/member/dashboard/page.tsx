"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useState, useEffect } from "react"

interface ElectionData {
  _id: string
  name: string
  description: string
  startDate: string
  endDate: string
  status: "upcoming" | "active" | "completed"
}

export default function MemberDashboard() {
  const [elections, setElections] = useState<ElectionData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchElections()
  }, [])

  const fetchElections = async () => {
    try {
      const response = await fetch("/api/elections/active")
      const data = await response.json()
      setElections(data.elections || [])
    } catch (error) {
      console.error("Failed to fetch elections:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-foreground">Member Dashboard</h1>
        <p className="mt-2 text-muted-foreground">
          Participate in secure elections and view results
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="p-6">
          <h3 className="font-semibold text-foreground">Active Elections</h3>
          <p className="mt-2 text-3xl font-bold text-primary">
            {elections.filter((e) => e.status === "active").length}
          </p>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold text-foreground">Upcoming Elections</h3>
          <p className="mt-2 text-3xl font-bold text-primary">
            {elections.filter((e) => e.status === "upcoming").length}
          </p>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold text-foreground">Voting Rights</h3>
          <p className="mt-2 text-3xl font-bold text-accent">✓ Eligible</p>
        </Card>
      </div>

      {/* Active Elections */}
      <Card className="p-6">
        <h2 className="mb-4 text-2xl font-bold text-foreground">Active Elections</h2>
        {loading ? (
          <p className="text-muted-foreground">Loading elections...</p>
        ) : elections.length === 0 ? (
          <p className="text-muted-foreground">No active elections at the moment</p>
        ) : (
          <div className="space-y-4">
            {elections.map((election) => (
              <div
                key={election._id}
                className="flex items-center justify-between rounded-lg border border-border p-4"
              >
                <div>
                  <h3 className="font-semibold text-foreground">{election.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {election.description}
                  </p>
                </div>
                <Link href={`/member/elections/${election._id}`}>
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                    Vote Now
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Features */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card className="p-6">
          <h3 className="font-bold text-foreground">Secure Voting</h3>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li>✓ Encrypted ballot</li>
            <li>✓ Anonymous votes</li>
            <li>✓ Verified submission</li>
          </ul>
        </Card>

        <Card className="p-6">
          <h3 className="font-bold text-foreground">Transparency</h3>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li>✓ View live results</li>
            <li>✓ Track vote count</li>
            <li>✓ Audit trail access</li>
          </ul>
        </Card>
      </div>
    </div>
  )
}
