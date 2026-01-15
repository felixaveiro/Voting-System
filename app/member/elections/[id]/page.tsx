"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useState, useEffect } from "react"

interface Candidate {
  _id: string
  name: string
  bio: string
}

interface Position {
  _id: string
  name: string
  description: string
  candidates: Candidate[]
}

interface Election {
  _id: string
  title: string
  description: string
  status: string
  positions: Position[]
}

export default function VotingPage() {
  const params = useParams()
  const router = useRouter()
  const electionId = params.id as string

  const [election, setElection] = useState<Election | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [selectedCandidates, setSelectedCandidates] = useState<Map<string, string>>(new Map())
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchElection()
  }, [electionId])

  const fetchElection = async () => {
    try {
      const response = await fetch(`/api/elections/${electionId}`)

      if (!response.ok) {
        setError("Election not found")
        setLoading(false)
        return
      }

      const data = await response.json()
      setElection(data.election)
    } catch (err) {
      console.error("Error fetching election:", err)
      setError("Failed to load election")
    } finally {
      setLoading(false)
    }
  }

  const selectCandidate = (positionId: string, candidateId: string) => {
    const newSelected = new Map(selectedCandidates)
    if (newSelected.get(positionId) === candidateId) {
      newSelected.delete(positionId)
    } else {
      newSelected.set(positionId, candidateId)
    }
    setSelectedCandidates(newSelected)
  }

  const isPositionSelected = (positionId: string): boolean => {
    return selectedCandidates.has(positionId)
  }

  const handleSubmitVote = async () => {
    // Check if all positions have candidates selected
    if (selectedCandidates.size !== election?.positions.length) {
      setError("Please select a candidate for all positions")
      return
    }

    setSubmitting(true)

    try {
      const votes = Array.from(selectedCandidates.entries()).map(([positionId, candidateId]) => ({
        positionId,
        candidateId,
      }))

      const response = await fetch("/api/votes/cast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          electionId,
          votes,
          voterId: localStorage.getItem("voterId"),
          userId: localStorage.getItem("userId"),
        }),
      })

      if (response.ok) {
        router.push(`/member/elections/${electionId}/confirmation`)
      } else {
        const data = await response.json()
        setError(data.error || "Failed to cast vote")
      }
    } catch (err) {
      console.error("Error casting vote:", err)
      setError("An error occurred. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="p-8">
        <p className="text-muted-foreground">Loading election...</p>
      </div>
    )
  }

  if (error || !election) {
    return (
      <div className="p-8">
        <Card className="p-6">
          <p className="text-destructive">{error || "Election not found"}</p>
          <Link href="/member/elections">
            <Button className="mt-4">Back to Elections</Button>
          </Link>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <Link href="/member/elections" className="text-primary hover:underline">
          ← Back to Elections
        </Link>
        <h1 className="mt-2 text-4xl font-bold text-foreground">{election.title}</h1>
        <p className="mt-2 text-muted-foreground">{election.description}</p>
      </div>

      {error && (
        <div className="mb-6 rounded-md bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Voting Area */}
        <div className="lg:col-span-2 space-y-6">
          {election.positions.map((position) => (
            <Card key={position._id} className="p-6">
              <h2 className="mb-4 text-2xl font-bold text-foreground">{position.name}</h2>
              {position.description && (
                <p className="mb-4 text-muted-foreground">{position.description}</p>
              )}

              <div className="space-y-3">
                {position.candidates.length === 0 ? (
                  <p className="text-muted-foreground">No candidates available for this position</p>
                ) : (
                  position.candidates.map((candidate) => {
                    const isSelected =
                      selectedCandidates.get(position._id) === candidate._id
                    return (
                      <button
                        key={candidate._id}
                        onClick={() => selectCandidate(position._id, candidate._id)}
                        className={`w-full rounded-lg border-2 p-4 text-left transition-all ${
                          isSelected
                            ? "border-primary bg-primary/10"
                            : "border-border hover:border-primary/50"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`mt-1 h-5 w-5 rounded-full border-2 flex-shrink-0 ${
                              isSelected
                                ? "border-primary bg-primary"
                                : "border-border"
                            }`}
                          />
                          <div className="flex-1">
                            <p className="font-semibold text-foreground">
                              {candidate.name}
                            </p>
                            {candidate.bio && (
                              <p className="mt-1 text-sm text-muted-foreground">
                                {candidate.bio}
                              </p>
                            )}
                          </div>
                        </div>
                      </button>
                    )
                  })
                )}
              </div>
            </Card>
          ))}

          {/* Submit Button */}
          <Card className="p-6">
            <Button
              onClick={handleSubmitVote}
              disabled={
                submitting ||
                selectedCandidates.size !== election.positions.length
              }
              className="w-full bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
              size="lg"
            >
              {submitting ? "Submitting Vote..." : "Submit Your Vote"}
            </Button>
            <p className="mt-3 text-center text-sm text-muted-foreground">
              {election.positions.length - selectedCandidates.size > 0
                ? `Please select a candidate for ${
                    election.positions.length - selectedCandidates.size
                  } more position${
                    election.positions.length - selectedCandidates.size !== 1
                      ? "s"
                      : ""
                  }`
                : "All positions selected. Ready to vote!"}
            </p>
          </Card>
        </div>

        {/* Summary Sidebar */}
        <div>
          <Card className="sticky top-8 p-6">
            <h3 className="mb-4 font-bold text-foreground">Voting Summary</h3>
            <div className="space-y-3">
              {election.positions.map((position) => {
                const selectedCandidateId = selectedCandidates.get(position._id)
                const selectedCandidate = position.candidates.find(
                  (c) => c._id === selectedCandidateId
                )

                return (
                  <div key={position._id} className="rounded-lg bg-muted p-3">
                    <p className="text-sm font-semibold text-foreground">
                      {position.name}
                    </p>
                    {selectedCandidate ? (
                      <p className="mt-1 text-sm text-primary">
                        ✓ {selectedCandidate.name}
                      </p>
                    ) : (
                      <p className="mt-1 text-sm text-destructive">
                        ✕ Not selected
                      </p>
                    )}
                  </div>
                )
              })}
            </div>

            <div className="mt-6 rounded-lg bg-blue-500/10 p-4">
              <p className="text-sm font-semibold text-blue-600">
                ℹ️ Important
              </p>
              <p className="mt-2 text-xs text-blue-600/80">
                You can only select one candidate per position. Review your
                selections before submitting.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
