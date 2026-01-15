"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { Election, Candidate } from "@/lib/types"

export default function VotingPage() {
  const params = useParams()
  const router = useRouter()
  const electionId = params.id as string

  const [election, setElection] = useState<Election | null>(null)
  const [selectedCandidates, setSelectedCandidates] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [confirmed, setConfirmed] = useState(false)

  useEffect(() => {
    const fetchElection = async () => {
      try {
        const response = await fetch(`/api/elections/${electionId}`)
        if (response.ok) {
          const data = await response.json()
          setElection(data.election)
        }
      } catch (error) {
        console.error("Failed to fetch election:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchElection()
  }, [electionId])

  const handleCandidateSelect = (candidateId: string) => {
    setSelectedCandidates((prev) => {
      if (prev.includes(candidateId)) {
        return prev.filter((id) => id !== candidateId)
      } else {
        // Single candidate selection for single-candidate elections
        return [candidateId]
      }
    })
  }

  const handleSubmitVote = async () => {
    if (selectedCandidates.length === 0) {
      alert("Please select at least one candidate")
      return
    }

    setConfirmed(true)
  }

  const handleConfirmVote = async () => {
    setSubmitting(true)

    try {
      const response = await fetch("/api/votes/cast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          electionId,
          selectedCandidates,
          voterId: localStorage.getItem("voterId"),
        }),
      })

      if (response.ok) {
        const data = await response.json()
        router.push(`/voter/elections/${electionId}/confirmation?code=${data.confirmationCode}`)
      } else {
        const data = await response.json()
        alert(data.error || "Failed to submit vote")
        setConfirmed(false)
      }
    } catch (error) {
      console.error("Error submitting vote:", error)
      alert("An error occurred while submitting your vote")
      setConfirmed(false)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Card className="p-8 text-center text-muted-foreground">Loading election...</Card>
      </div>
    )
  }

  if (!election) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Card className="p-8 text-center text-destructive">Election not found</Card>
      </div>
    )
  }

  if (confirmed) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8">
        <Card className="max-w-2xl p-8">
          <h1 className="text-3xl font-bold text-foreground">Confirm Your Vote</h1>
          <p className="mt-4 text-muted-foreground">
            Review your selections below. Once submitted, your vote cannot be changed.
          </p>

          <div className="mt-6 space-y-3">
            {selectedCandidates.map((candidateId) => {
              const candidate = election.candidates?.find((c) => c._id === candidateId)
              return (
                <div key={candidateId} className="rounded-lg border-2 border-accent bg-accent/5 p-4">
                  <p className="font-semibold text-foreground">{candidate?.name}</p>
                  <p className="text-sm text-muted-foreground">{candidate?.position}</p>
                </div>
              )
            })}
          </div>

          <div className="mt-8 flex gap-4">
            <Button type="button" variant="outline" onClick={() => setConfirmed(false)} className="flex-1">
              Back
            </Button>
            <Button
              type="button"
              onClick={handleConfirmVote}
              disabled={submitting}
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {submitting ? "Submitting..." : "Submit Vote"}
            </Button>
          </div>

          <div className="mt-6 rounded-lg bg-muted/50 p-4 text-xs text-muted-foreground">
            <p className="font-semibold">🔒 Security Notice</p>
            <p className="mt-2">
              Your vote is encrypted end-to-end and stored securely. Your identity will not be linked to your vote.
            </p>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-4xl">
        {/* Election Info */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground">{election.title}</h1>
          <p className="mt-3 text-lg text-muted-foreground">{election.description}</p>
        </div>

        {/* Instructions */}
        <Card className="mb-8 border-l-4 border-l-accent bg-accent/5 p-6">
          <p className="text-sm font-semibold text-foreground">Instructions</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Select your preferred candidate(s) below. Review your selections carefully before submitting.
          </p>
        </Card>

        {/* Candidates */}
        <div className="mb-8 space-y-4">
          <h2 className="text-2xl font-bold text-foreground">Candidates</h2>
          {election.candidates && election.candidates.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {election.candidates.map((candidate: Candidate) => (
                <Card
                  key={candidate._id}
                  className={`cursor-pointer border-2 p-6 transition-all ${
                    selectedCandidates.includes(candidate._id)
                      ? "border-accent bg-accent/10"
                      : "border-border hover:border-primary/50"
                  }`}
                  onClick={() => handleCandidateSelect(candidate._id)}
                >
                  <div className="flex items-start gap-4">
                    {candidate.imageUrl && (
                      <img
                        src={candidate.imageUrl || "/placeholder.svg"}
                        alt={candidate.name}
                        className="h-16 w-16 rounded-full object-cover"
                      />
                    )}
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-foreground">{candidate.name}</h3>
                      <p className="text-sm font-medium text-primary">{candidate.position}</p>
                      {candidate.bio && <p className="mt-2 text-sm text-muted-foreground">{candidate.bio}</p>}
                    </div>
                    {selectedCandidates.includes(candidate._id) && <div className="text-2xl text-accent">✓</div>}
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center text-muted-foreground">No candidates available</Card>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <Button variant="outline" onClick={() => router.back()} className="flex-1">
            Cancel
          </Button>
          <Button
            onClick={handleSubmitVote}
            disabled={selectedCandidates.length === 0}
            className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Review & Submit Vote
          </Button>
        </div>
      </div>
    </div>
  )
}
