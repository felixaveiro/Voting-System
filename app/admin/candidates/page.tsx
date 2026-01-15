"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useState, useEffect } from "react"

interface Candidate {
  _id: string
  name: string
  electionId: string
  partyAffiliation?: string
  bio?: string
  createdAt: string
}

export default function ManageCandidates() {
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    electionId: "",
    partyAffiliation: "",
    bio: "",
  })

  useEffect(() => {
    fetchCandidates()
  }, [])

  const fetchCandidates = async () => {
    try {
      const response = await fetch("/api/candidates/list")
      const data = await response.json()
      setCandidates(data.candidates || [])
    } catch (error) {
      console.error("Failed to fetch candidates:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch("/api/candidates/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setFormData({ name: "", electionId: "", partyAffiliation: "", bio: "" })
        setShowForm(false)
        fetchCandidates()
      }
    } catch (error) {
      console.error("Failed to create candidate:", error)
    }
  }

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-foreground">Manage Candidates</h1>
          <p className="mt-2 text-muted-foreground">Add and manage election candidates</p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
        >
          + Add Candidate
        </Button>
      </div>

      {/* Add Candidate Form */}
      {showForm && (
        <Card className="mb-8 p-6">
          <h2 className="mb-4 text-xl font-bold text-foreground">Add New Candidate</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name" className="text-sm font-semibold">
                Candidate Name
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="John Doe"
                required
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="electionId" className="text-sm font-semibold">
                Election ID
              </Label>
              <Input
                id="electionId"
                value={formData.electionId}
                onChange={(e) => setFormData({ ...formData, electionId: e.target.value })}
                placeholder="Election ID"
                required
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="partyAffiliation" className="text-sm font-semibold">
                Party Affiliation
              </Label>
              <Input
                id="partyAffiliation"
                value={formData.partyAffiliation}
                onChange={(e) => setFormData({ ...formData, partyAffiliation: e.target.value })}
                placeholder="Party Name"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="bio" className="text-sm font-semibold">
                Bio
              </Label>
              <textarea
                id="bio"
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder="Candidate biography"
                className="mt-1 rounded-md border border-border bg-background px-3 py-2 text-foreground"
                rows={4}
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90">
                Create Candidate
              </Button>
              <Button
                type="button"
                onClick={() => setShowForm(false)}
                variant="outline"
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Candidates List */}
      {loading ? (
        <p className="text-muted-foreground">Loading candidates...</p>
      ) : candidates.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">No candidates added yet</p>
        </Card>
      ) : (
        <div className="grid gap-4">
          {candidates.map((candidate) => (
            <Card key={candidate._id} className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-foreground">{candidate.name}</h3>
                  {candidate.partyAffiliation && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      Party: {candidate.partyAffiliation}
                    </p>
                  )}
                  {candidate.bio && (
                    <p className="mt-2 text-sm text-muted-foreground">{candidate.bio}</p>
                  )}
                  <p className="mt-2 text-xs text-muted-foreground">
                    Added: {new Date(candidate.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    Edit
                  </Button>
                  <Button variant="outline" size="sm" className="text-destructive">
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
