"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import type { User } from "@/lib/types"

export default function VoterManagementPage() {
  const [voters, setVoters] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    const fetchVoters = async () => {
      try {
        const response = await fetch("/api/voters/list")
        if (response.ok) {
          const data = await response.json()
          setVoters(data.voters || [])
        }
      } catch (error) {
        console.error("Failed to fetch voters:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchVoters()
  }, [])

  const filteredVoters = voters.filter(
    (voter) =>
      voter.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      voter.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      voter.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      voter.voterId.includes(searchTerm),
  )

  const eligibleCount = voters.filter((v) => v.isEligible).length

  const handleToggleEligibility = async (voterId: string, currentStatus: boolean) => {
    try {
      const response = await fetch("/api/voters/toggle-eligibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ voterId, isEligible: !currentStatus }),
      })

      if (response.ok) {
        setVoters(voters.map((v) => (v._id === voterId ? { ...v, isEligible: !currentStatus } : v)))
      }
    } catch (error) {
      console.error("Failed to toggle eligibility:", error)
    }
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground">Voter Management</h1>
        <p className="mt-2 text-muted-foreground">Manage voter registrations and eligibility</p>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="p-6">
          <p className="text-sm text-muted-foreground">Total Voters</p>
          <p className="mt-2 text-3xl font-bold text-primary">{voters.length}</p>
        </Card>
        <Card className="p-6">
          <p className="text-sm text-muted-foreground">Verified Voters</p>
          <p className="mt-2 text-3xl font-bold text-accent">{eligibleCount}</p>
        </Card>
        <Card className="p-6">
          <p className="text-sm text-muted-foreground">Pending Verification</p>
          <p className="mt-2 text-3xl font-bold text-primary">{voters.length - eligibleCount}</p>
        </Card>
      </div>

      {/* Search */}
      <Card className="mb-6 p-6">
        <Input
          placeholder="Search by name, email, or voter ID..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </Card>

      {/* Voters Table */}
      {loading ? (
        <Card className="p-8 text-center text-muted-foreground">Loading voters...</Card>
      ) : filteredVoters.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">No voters found</Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-border bg-muted/50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Voter ID</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Name</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Email</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Registered</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredVoters.map((voter) => (
                  <tr key={voter._id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 text-sm font-mono text-foreground">{voter.voterId}</td>
                    <td className="px-6 py-4 text-sm text-foreground">
                      {voter.firstName} {voter.lastName}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{voter.email}</td>
                    <td className="px-6 py-4 text-sm">
                      {voter.isEligible ? (
                        <span className="inline-block rounded-full bg-accent/20 px-3 py-1 text-xs font-semibold text-accent">
                          Verified
                        </span>
                      ) : (
                        <span className="inline-block rounded-full bg-muted/50 px-3 py-1 text-xs font-semibold text-muted-foreground">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {new Date(voter.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <Button
                        size="sm"
                        variant={voter.isEligible ? "destructive" : "default"}
                        onClick={() => handleToggleEligibility(voter._id, voter.isEligible)}
                      >
                        {voter.isEligible ? "Revoke" : "Approve"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-border px-6 py-4 text-sm text-muted-foreground">
            Showing {filteredVoters.length} of {voters.length} voters
          </div>
        </Card>
      )}
    </div>
  )
}
