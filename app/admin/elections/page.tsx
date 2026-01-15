"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { Election } from "@/lib/types"

export default function ElectionsPage() {
  const [elections, setElections] = useState<Election[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchElections = async () => {
      try {
        const response = await fetch("/api/elections/list")
        if (response.ok) {
          const data = await response.json()
          setElections(data.elections || [])
        }
      } catch (error) {
        console.error("Failed to fetch elections:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchElections()
  }, [])

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-foreground">Elections</h1>
          <p className="mt-2 text-muted-foreground">Create and manage elections</p>
        </div>
        <Link href="/admin/elections/create">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">+ New Election</Button>
        </Link>
      </div>

      {loading ? (
        <Card className="p-8 text-center text-muted-foreground">Loading...</Card>
      ) : elections.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">No elections yet. Create one to get started.</Card>
      ) : (
        <div className="space-y-4">
          {elections.map((election) => (
            <Card key={election._id} className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-foreground">{election.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{election.description}</p>
                  <div className="mt-3 flex flex-wrap gap-4 text-sm">
                    <span className="text-muted-foreground">
                      Status: <span className="font-semibold capitalize text-foreground">{election.status}</span>
                    </span>
                    <span className="text-muted-foreground">
                      Candidates:{" "}
                      <span className="font-semibold text-foreground">{election.candidates?.length || 0}</span>
                    </span>
                  </div>
                </div>
                <div className="ml-4 flex gap-2">
                  <Link href={`/admin/elections/${election._id}`}>
                    <Button variant="outline">Edit</Button>
                  </Link>
                  <Link href={`/admin/elections/${election._id}/candidates`}>
                    <Button variant="outline">Candidates</Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
