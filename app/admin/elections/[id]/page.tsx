"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useState, useEffect } from "react"

interface Election {
  _id: string
  title: string
  name: string
  description: string
  startDate: string
  endDate: string
  status: "draft" | "active" | "completed"
  candidates: any[]
  createdAt: string
}

export default function ElectionDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const electionId = params.id as string

  const [election, setElection] = useState<Election | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    startDate: "",
    endDate: "",
  })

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
      setFormData({
        title: data.election.title || data.election.name,
        description: data.election.description,
        startDate: data.election.startDate,
        endDate: data.election.endDate,
      })
    } catch (err) {
      console.error("Error fetching election:", err)
      setError("Failed to load election")
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch(`/api/elections/${electionId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setIsEditing(false)
        fetchElection()
      } else {
        setError("Failed to update election")
      }
    } catch (err) {
      console.error("Error updating election:", err)
      setError("An error occurred")
    }
  }

  const handleActivate = async () => {
    try {
      const response = await fetch(`/api/elections/${electionId}/activate`, {
        method: "POST",
      })

      if (response.ok) {
        fetchElection()
      } else {
        setError("Failed to activate election")
      }
    } catch (err) {
      console.error("Error activating election:", err)
      setError("An error occurred")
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
          <Link href="/admin/elections">
            <Button className="mt-4">Back to Elections</Button>
          </Link>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <Link href="/admin/elections" className="text-primary hover:underline">
            ← Back to Elections
          </Link>
          <h1 className="mt-2 text-4xl font-bold text-foreground">{election.title || election.name}</h1>
          <p className="mt-2 text-muted-foreground">
            Status: <span className="font-semibold capitalize">{election.status}</span>
          </p>
        </div>
        <div className="flex gap-2">
          {election.status === "draft" && (
            <Button onClick={handleActivate} className="bg-green-600 hover:bg-green-700">
              Activate Election
            </Button>
          )}
          <Button variant="outline" onClick={() => setIsEditing(!isEditing)}>
            {isEditing ? "Cancel" : "Edit"}
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Election Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <h2 className="mb-4 text-2xl font-bold text-foreground">Election Details</h2>

            {isEditing ? (
              <form onSubmit={handleUpdate} className="space-y-4">
                <div>
                  <Label htmlFor="title" className="text-sm font-semibold">
                    Title
                  </Label>
                  <Input
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="description" className="text-sm font-semibold">
                    Description
                  </Label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={4}
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="startDate" className="text-sm font-semibold">
                      Start Date
                    </Label>
                    <Input
                      id="startDate"
                      name="startDate"
                      type="datetime-local"
                      value={formData.startDate}
                      onChange={handleInputChange}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="endDate" className="text-sm font-semibold">
                      End Date
                    </Label>
                    <Input
                      id="endDate"
                      name="endDate"
                      type="datetime-local"
                      value={formData.endDate}
                      onChange={handleInputChange}
                      className="mt-1"
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full bg-primary hover:bg-primary/90">
                  Save Changes
                </Button>
              </form>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">Description</p>
                  <p className="mt-1 text-foreground">{election.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-semibold text-muted-foreground">Start Date</p>
                    <p className="mt-1 text-foreground">
                      {new Date(election.startDate).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-muted-foreground">End Date</p>
                    <p className="mt-1 text-foreground">
                      {new Date(election.endDate).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-semibold text-muted-foreground">Created At</p>
                  <p className="mt-1 text-foreground">
                    {new Date(election.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            )}
          </Card>

          {/* Candidates */}
          <Card className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-foreground">Candidates</h2>
              <Link href={`/admin/elections/${electionId}/candidates/add`}>
                <Button size="sm">+ Add Candidate</Button>
              </Link>
            </div>

            {election.candidates && election.candidates.length > 0 ? (
              <div className="space-y-3">
                {election.candidates.map((candidate: any) => (
                  <div key={candidate._id} className="flex items-center justify-between rounded-lg border border-border p-3">
                    <div>
                      <p className="font-semibold text-foreground">{candidate.name}</p>
                      {candidate.partyAffiliation && (
                        <p className="text-sm text-muted-foreground">
                          Party: {candidate.partyAffiliation}
                        </p>
                      )}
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
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No candidates added yet</p>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="mb-4 font-bold text-foreground">Election Info</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-muted-foreground">Status</p>
                <p className="mt-1 capitalize font-semibold text-foreground">{election.status}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Total Candidates</p>
                <p className="mt-1 font-semibold text-foreground">
                  {election.candidates?.length || 0}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="mb-4 font-bold text-foreground">Quick Actions</h3>
            <div className="space-y-2">
              <Link href={`/admin/elections/${electionId}/candidates/add`}>
                <Button size="sm" variant="outline" className="w-full">
                  Add Candidate
                </Button>
              </Link>
              <Link href={`/admin/elections/${electionId}/results`}>
                <Button size="sm" variant="outline" className="w-full">
                  View Results
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
