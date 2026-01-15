"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useEffect, useState } from "react"

interface Election {
  _id: string
  name: string
  description: string
  status: "active" | "upcoming" | "completed"
  startDate: string
  endDate: string
}

export default function MemberElections() {
  const [elections, setElections] = useState<Election[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchElections()
  }, [])

  const fetchElections = async () => {
    try {
      const response = await fetch("/api/elections/list")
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
      <div>
        <h1 className="text-4xl font-bold text-foreground">Elections</h1>
        <p className="mt-2 text-muted-foreground">
          Browse and participate in available elections
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-border">
        <button className="border-b-2 border-primary px-4 py-2 font-semibold text-primary">
          All Elections
        </button>
        <button className="border-b-2 border-transparent px-4 py-2 font-semibold text-muted-foreground hover:text-foreground">
          Active
        </button>
        <button className="border-b-2 border-transparent px-4 py-2 font-semibold text-muted-foreground hover:text-foreground">
          Completed
        </button>
      </div>

      {/* Elections List */}
      {loading ? (
        <p className="text-muted-foreground">Loading elections...</p>
      ) : elections.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">No elections available</p>
        </Card>
      ) : (
        <div className="grid gap-4">
          {elections.map((election) => (
            <Card key={election._id} className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-semibold text-foreground">
                      {election.name}
                    </h3>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        election.status === "active"
                          ? "bg-green-500/20 text-green-600"
                          : election.status === "upcoming"
                            ? "bg-blue-500/20 text-blue-600"
                            : "bg-gray-500/20 text-gray-600"
                      }`}
                    >
                      {election.status.charAt(0).toUpperCase() + election.status.slice(1)}
                    </span>
                  </div>
                  <p className="mt-2 text-muted-foreground">{election.description}</p>
                  <div className="mt-4 flex gap-6 text-sm text-muted-foreground">
                    <div>
                      <p className="font-semibold text-foreground">Start Date</p>
                      <p>{new Date(election.startDate).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">End Date</p>
                      <p>{new Date(election.endDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
                <Link href={`/member/elections/${election._id}`}>
                  <Button
                    disabled={election.status !== "active"}
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    {election.status === "active" ? "Vote" : "View"}
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
