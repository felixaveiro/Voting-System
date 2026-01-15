"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { Election, VoteResult } from "@/lib/types"

interface ElectionWithResults extends Election {
  results: VoteResult[]
  totalVotes: number
}

export default function ResultsPage() {
  const [elections, setElections] = useState<ElectionWithResults[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedElection, setSelectedElection] = useState<string | null>(null)

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await fetch("/api/results/elections")
        if (response.ok) {
          const data = await response.json()
          setElections(data.elections || [])
          if (data.elections?.length > 0) {
            setSelectedElection(data.elections[0]._id)
          }
        }
      } catch (error) {
        console.error("Failed to fetch results:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchResults()
  }, [])

  const currentElection = elections.find((e) => e._id === selectedElection)

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground">Election Results</h1>
        <p className="mt-2 text-muted-foreground">View live voting results and detailed statistics</p>
      </div>

      {loading ? (
        <Card className="p-8 text-center text-muted-foreground">Loading results...</Card>
      ) : elections.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">No elections with results yet</Card>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Election List */}
          <div className="lg:col-span-1">
            <h2 className="mb-4 text-lg font-semibold text-foreground">Elections</h2>
            <div className="space-y-2">
              {elections.map((election) => (
                <button
                  key={election._id}
                  onClick={() => setSelectedElection(election._id)}
                  className={`w-full rounded-lg p-4 text-left transition-all ${
                    selectedElection === election._id
                      ? "bg-primary/10 border-l-4 border-l-primary"
                      : "border border-border hover:border-primary/50"
                  }`}
                >
                  <p className="font-semibold text-foreground">{election.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {election.totalVotes} vote{election.totalVotes !== 1 ? "s" : ""}
                  </p>
                  <span className="mt-2 inline-block rounded-full bg-muted px-2 py-1 text-xs font-semibold text-muted-foreground capitalize">
                    {election.status}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Results Detail */}
          {currentElection && (
            <div className="lg:col-span-2 space-y-6">
              {/* Header */}
              <Card className="p-6">
                <h3 className="text-2xl font-bold text-foreground">{currentElection.title}</h3>
                <p className="mt-2 text-muted-foreground">{currentElection.description}</p>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Votes Cast</p>
                    <p className="mt-1 text-3xl font-bold text-primary">{currentElection.totalVotes}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Candidates</p>
                    <p className="mt-1 text-3xl font-bold text-primary">{currentElection.candidates?.length || 0}</p>
                  </div>
                </div>
              </Card>

              {/* Results Chart */}
              <Card className="p-6">
                <h4 className="mb-6 text-lg font-semibold text-foreground">Vote Distribution</h4>
                {currentElection.results && currentElection.results.length > 0 ? (
                  <div className="space-y-4">
                    {currentElection.results
                      .sort((a, b) => b.voteCount - a.voteCount)
                      .map((result, index) => (
                        <div key={result._id}>
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <p className="font-semibold text-foreground">{result.candidateName}</p>
                              <p className="text-sm text-muted-foreground">
                                {result.voteCount} vote{result.voteCount !== 1 ? "s" : ""} (
                                {result.percentage.toFixed(1)}%)
                              </p>
                            </div>
                            <div className="ml-4 text-right">
                              <p className="text-lg font-bold text-primary">{result.percentage.toFixed(1)}%</p>
                            </div>
                          </div>
                          {/* Progress bar */}
                          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                            <div
                              className={`h-full bg-gradient-to-r from-primary to-primary/70 transition-all duration-300`}
                              style={{ width: `${Math.max(result.percentage, 5)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">No votes yet</p>
                )}
              </Card>

              {/* Export Options */}
              <Card className="p-6">
                <h4 className="mb-4 text-lg font-semibold text-foreground">Export Results</h4>
                <div className="flex gap-3">
                  <Button variant="outline">Download CSV</Button>
                  <Button variant="outline">Download PDF Report</Button>
                </div>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
