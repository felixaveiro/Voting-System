"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { Election, VoteResult } from "@/lib/types"

interface ResultData {
  election: Election
  results: VoteResult[]
  totalVotes: number
}

export default function VoterResultsPage() {
  const params = useParams()
  const router = useRouter()
  const electionId = params.id as string

  const [data, setData] = useState<ResultData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await fetch(`/api/results/${electionId}`)
        if (response.ok) {
          const result = await response.json()
          setData(result)
        }
      } catch (error) {
        console.error("Failed to fetch results:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchResults()
  }, [electionId])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Card className="p-8 text-center text-muted-foreground">Loading results...</Card>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Card className="p-8 text-center text-destructive">Results not found</Card>
      </div>
    )
  }

  const { election, results, totalVotes } = data

  return (
    <div className="p-8">
      <Button variant="outline" onClick={() => router.back()} className="mb-6">
        ← Back
      </Button>

      <div className="mx-auto max-w-4xl">
        {/* Election Info */}
        <Card className="mb-8 p-8">
          <h1 className="text-4xl font-bold text-foreground">{election.title}</h1>
          <p className="mt-3 text-lg text-muted-foreground">{election.description}</p>

          <div className="mt-6 grid grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Total Votes</p>
              <p className="mt-2 text-3xl font-bold text-primary">{totalVotes}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Candidates</p>
              <p className="mt-2 text-3xl font-bold text-primary">{election.candidates?.length || 0}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <p className="mt-2 text-2xl font-bold capitalize text-accent">{election.status}</p>
            </div>
          </div>
        </Card>

        {/* Results */}
        <Card className="p-8">
          <h2 className="mb-6 text-2xl font-bold text-foreground">Results by Candidate</h2>

          {results && results.length > 0 ? (
            <div className="space-y-6">
              {results
                .sort((a, b) => b.voteCount - a.voteCount)
                .map((result, index) => {
                  const isWinner = index === 0 && results.length > 0
                  return (
                    <div key={result._id}>
                      <div className="flex items-end justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-foreground">{result.candidateName}</p>
                            {isWinner && (
                              <span className="inline-block rounded-full bg-accent/20 px-2 py-1 text-xs font-semibold text-accent">
                                Leading
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {result.voteCount} vote{result.voteCount !== 1 ? "s" : ""} ({result.percentage.toFixed(1)}%)
                          </p>
                        </div>
                        <p className="ml-4 text-right text-2xl font-bold text-primary">
                          {result.percentage.toFixed(1)}%
                        </p>
                      </div>

                      {/* Progress Bar */}
                      <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className={`h-full transition-all duration-500 ${
                            isWinner
                              ? "bg-gradient-to-r from-accent to-accent/70"
                              : "bg-gradient-to-r from-primary to-primary/70"
                          }`}
                          style={{ width: `${Math.max(result.percentage, 3)}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
            </div>
          ) : (
            <p className="text-muted-foreground">No voting results available yet</p>
          )}
        </Card>

        {/* Security Notice */}
        <Card className="mt-8 border-l-4 border-l-accent bg-accent/5 p-6">
          <p className="font-semibold text-foreground">🔒 Transparency & Security</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>✓ Results are aggregated from encrypted ballots</li>
            <li>✓ Individual votes remain private and secure</li>
            <li>✓ Results are auditable and verifiable</li>
            <li>✓ No voter identity linked to vote data</li>
          </ul>
        </Card>
      </div>
    </div>
  )
}
