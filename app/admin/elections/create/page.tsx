"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface Candidate {
  id: string
  name: string
  bio: string
}

interface Position {
  id: string
  name: string
  description: string
  candidates: Candidate[]
}

export default function CreateElectionPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [userId, setUserId] = useState<string>("")
  const [positions, setPositions] = useState<Position[]>([])
  const [showPositionForm, setShowPositionForm] = useState(false)
  const [currentPositionId, setCurrentPositionId] = useState<string | null>(null)
  const [showCandidateForm, setShowCandidateForm] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    startDate: "",
    endDate: "",
  })

  const [positionForm, setPositionForm] = useState({
    name: "",
    description: "",
  })

  const [candidateForm, setCandidateForm] = useState({
    name: "",
    bio: "",
  })

  useEffect(() => {
    // Get admin ID from localStorage
    const storedUserId = localStorage.getItem("userId")
    const userRole = localStorage.getItem("userRole")
    
    if (!storedUserId || userRole !== "admin") {
      router.push("/auth/login")
      return
    }
    
    setUserId(storedUserId)
  }, [router])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setError("")
  }

  const addPosition = () => {
    if (!positionForm.name) {
      setError("Position name is required")
      return
    }

    const newPosition: Position = {
      id: Date.now().toString(),
      name: positionForm.name,
      description: positionForm.description,
      candidates: [],
    }

    setPositions([...positions, newPosition])
    setPositionForm({ name: "", description: "" })
    setShowPositionForm(false)
  }

  const removePosition = (positionId: string) => {
    setPositions(positions.filter((p) => p.id !== positionId))
  }

  const addCandidate = (positionId: string) => {
    if (!candidateForm.name) {
      setError("Candidate name is required")
      return
    }

    setPositions(
      positions.map((position) => {
        if (position.id === positionId) {
          return {
            ...position,
            candidates: [
              ...position.candidates,
              {
                id: Date.now().toString(),
                name: candidateForm.name,
                bio: candidateForm.bio,
              },
            ],
          }
        }
        return position
      })
    )

    setCandidateForm({ name: "", bio: "" })
    setShowCandidateForm(null)
    setError("")
  }

  const removeCandidate = (positionId: string, candidateId: string) => {
    setPositions(
      positions.map((position) => {
        if (position.id === positionId) {
          return {
            ...position,
            candidates: position.candidates.filter((c) => c.id !== candidateId),
          }
        }
        return position
      })
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!userId) {
      setError("User ID not found. Please login again.")
      return
    }

    if (!formData.title || !formData.startDate || !formData.endDate) {
      setError("Please fill in all required fields")
      return
    }

    if (positions.length === 0) {
      setError("Please add at least one position")
      return
    }

    setLoading(true)

    try {
      const response = await fetch("/api/elections/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          positions: positions.map((p) => ({
            name: p.name,
            description: p.description,
            candidates: p.candidates.map((c) => ({
              name: c.name,
              bio: c.bio,
            })),
          })),
          createdBy: userId,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        router.push(`/admin/elections/${data.electionId}`)
      } else {
        setError(data.error || "Failed to create election")
      }
    } catch (error) {
      console.error("Error creating election:", error)
      setError("An error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-8">
      <h1 className="mb-8 text-4xl font-bold text-foreground">Create New Election</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-8">
            {error && <div className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="title" className="block text-sm font-semibold text-foreground">
                  Election Title
                </Label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g., Executive Committee Election 2024"
                  required
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="description" className="block text-sm font-semibold text-foreground">
                  Description
                </Label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe the election purpose and scope"
                  rows={4}
                  className="mt-2 w-full rounded-md border border-input bg-card px-3 py-2 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startDate" className="block text-sm font-semibold text-foreground">
                    Start Date & Time
                  </Label>
                  <Input
                    id="startDate"
                    name="startDate"
                    type="datetime-local"
                    value={formData.startDate}
                    onChange={handleChange}
                    required
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="endDate" className="block text-sm font-semibold text-foreground">
                    End Date & Time
                  </Label>
                  <Input
                    id="endDate"
                    name="endDate"
                    type="datetime-local"
                    value={formData.endDate}
                    onChange={handleChange}
                    required
                    className="mt-2"
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <Button type="submit" disabled={loading} className="bg-primary text-primary-foreground hover:bg-primary/90">
                  {loading ? "Creating..." : "Create Election"}
                </Button>
                <Button type="button" variant="outline" onClick={() => router.back()}>
                  Cancel
                </Button>
              </div>
            </form>
          </Card>

          {/* Positions Section */}
          <Card className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-foreground">Positions</h2>
              {!showPositionForm && (
                <Button onClick={() => setShowPositionForm(true)} size="sm">
                  + Add Position
                </Button>
              )}
            </div>

            {showPositionForm && (
              <div className="mb-6 space-y-3 rounded-lg border border-border p-4">
                <Input
                  placeholder="Position Name (e.g., President)"
                  value={positionForm.name}
                  onChange={(e) => setPositionForm({ ...positionForm, name: e.target.value })}
                />
                <textarea
                  placeholder="Position Description"
                  rows={2}
                  value={positionForm.description}
                  onChange={(e) => setPositionForm({ ...positionForm, description: e.target.value })}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
                />
                <div className="flex gap-2">
                  <Button onClick={addPosition} size="sm">
                    Add Position
                  </Button>
                  <Button onClick={() => setShowPositionForm(false)} size="sm" variant="outline">
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {positions.length === 0 ? (
              <p className="text-muted-foreground">No positions added yet</p>
            ) : (
              <div className="space-y-4">
                {positions.map((position) => (
                  <div key={position.id} className="rounded-lg border border-border p-4">
                    <div className="mb-3 flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-foreground">{position.name}</h3>
                        {position.description && (
                          <p className="text-sm text-muted-foreground">{position.description}</p>
                        )}
                      </div>
                      <Button
                        onClick={() => removePosition(position.id)}
                        size="sm"
                        variant="outline"
                        className="text-destructive"
                      >
                        Delete
                      </Button>
                    </div>

                    {/* Candidates for this position */}
                    <div className="ml-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-foreground">Candidates</p>
                        {showCandidateForm !== position.id && (
                          <Button
                            onClick={() => setShowCandidateForm(position.id)}
                            size="sm"
                            variant="outline"
                          >
                            + Add
                          </Button>
                        )}
                      </div>

                      {showCandidateForm === position.id && (
                        <div className="space-y-2 rounded-lg bg-muted p-3">
                          <Input
                            placeholder="Candidate Name"
                            value={candidateForm.name}
                            onChange={(e) => setCandidateForm({ ...candidateForm, name: e.target.value })}
                            size={1}
                          />
                          <textarea
                            placeholder="Candidate Bio"
                            rows={2}
                            value={candidateForm.bio}
                            onChange={(e) => setCandidateForm({ ...candidateForm, bio: e.target.value })}
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
                          />
                          <div className="flex gap-2">
                            <Button
                              onClick={() => addCandidate(position.id)}
                              size="sm"
                            >
                              Add Candidate
                            </Button>
                            <Button
                              onClick={() => setShowCandidateForm(null)}
                              size="sm"
                              variant="outline"
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      )}

                      {position.candidates.length === 0 ? (
                        <p className="text-xs text-muted-foreground">No candidates added</p>
                      ) : (
                        <div className="space-y-1">
                          {position.candidates.map((candidate) => (
                            <div key={candidate.id} className="flex items-center justify-between rounded bg-muted p-2">
                              <div>
                                <p className="text-sm font-semibold text-foreground">{candidate.name}</p>
                                {candidate.bio && (
                                  <p className="text-xs text-muted-foreground">{candidate.bio}</p>
                                )}
                              </div>
                              <Button
                                onClick={() => removeCandidate(position.id, candidate.id)}
                                size="sm"
                                variant="ghost"
                                className="text-destructive"
                              >
                                ✕
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Summary Sidebar */}
        <div>
          <Card className="sticky top-8 p-6">
            <h3 className="mb-4 font-bold text-foreground">Summary</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-muted-foreground">Positions</p>
                <p className="text-2xl font-bold text-primary">{positions.length}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Total Candidates</p>
                <p className="text-2xl font-bold text-primary">
                  {positions.reduce((sum, p) => sum + p.candidates.length, 0)}
                </p>
              </div>
              <div className="rounded-lg bg-muted p-3">
                <p className="text-xs font-semibold text-muted-foreground">POSITIONS LIST</p>
                <div className="mt-2 space-y-1">
                  {positions.map((p) => (
                    <div key={p.id}>
                      <p className="text-xs font-semibold text-foreground">{p.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {p.candidates.length} candidate{p.candidates.length !== 1 ? "s" : ""}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
