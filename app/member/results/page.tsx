"use client"

import { Card } from "@/components/ui/card"
import { useEffect, useState } from "react"

interface ElectionResult {
  _id: string
  name: string
  totalVotes: number
  candidates: {
    name: string
    votes: number
    percentage: number
  }[]
}

export default function MemberResults() {
  const [results, setResults] = useState<ElectionResult[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchResults()
  }, [])

  const fetchResults = async () => {
    try {
      const response = await fetch("/api/results/elections")
      const data = await response.json()
      setResults(data.results || [])
    } catch (error) {
      console.error("Failed to fetch results:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-foreground">Election Results</h1>
        <p className="mt-2 text-muted-foreground">
          View real-time results from completed elections
        </p>
      </div>

      {loading ? (
        <p className="text-muted-foreground">Loading results...</p>
      ) : results.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">No completed elections yet</p>
        </Card>
      ) : (
        <div className="space-y-8">
          {results.map((election) => (
            <Card key={election._id} className="p-6">
              <h2 className="text-2xl font-bold text-foreground">{election.name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Total Votes: {election.totalVotes}
              </p>

              <div className="mt-6 space-y-4">
                {election.candidates.map((candidate) => (
                  <div key={candidate.name}>
                    <div className="flex justify-between text-sm">
                      <span className="font-semibold text-foreground">
                        {candidate.name}
                      </span>
                      <span className="text-muted-foreground">
                        {candidate.votes} votes ({candidate.percentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="mt-2 h-3 w-full rounded-full bg-muted">
                      <div
                        className="h-3 rounded-full bg-primary transition-all"
                        style={{ width: `${candidate.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
