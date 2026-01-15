import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

async function getVotersCount() {
  try {
    const response = await fetch(
      `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/voters/list`,
      { cache: "no-store" }
    )
    const data = await response.json()
    return data.count || 0
  } catch (error) {
    console.error("Error fetching voters:", error)
    return 0
  }
}

async function getElectionsCount() {
  try {
    const response = await fetch(
      `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/elections/list`,
      { cache: "no-store" }
    )
    const data = await response.json()
    return data.elections?.length || 0
  } catch (error) {
    console.error("Error fetching elections:", error)
    return 0
  }
}

export default async function AdminDashboard() {
  const votersCount = await getVotersCount()
  const electionsCount = await getElectionsCount()

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="mt-2 text-muted-foreground">Manage elections, candidates, voters, and view voting results</p>
      </div>

      {/* Quick Actions */}
      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="p-6">
          <h3 className="font-semibold text-foreground">Active Elections</h3>
          <p className="mt-2 text-3xl font-bold text-primary">{electionsCount}</p>
          <Link href="/admin/elections">
            <Button className="mt-4 w-full">Manage Elections</Button>
          </Link>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold text-foreground">Registered Members</h3>
          <p className="mt-2 text-3xl font-bold text-primary">{votersCount}</p>
          <Link href="/admin/voters">
            <Button className="mt-4 w-full">Manage Members</Button>
          </Link>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold text-foreground">Candidates</h3>
          <p className="mt-2 text-3xl font-bold text-accent">0</p>
          <Link href="/admin/candidates">
            <Button className="mt-4 w-full">Manage Candidates</Button>
          </Link>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold text-foreground">Votes Cast</h3>
          <p className="mt-2 text-3xl font-bold text-accent">0</p>
          <Link href="/admin/results">
            <Button className="mt-4 w-full">View Results</Button>
          </Link>
        </Card>
      </div>

      {/* Create Election */}
      <Card className="p-6">
        <h2 className="mb-4 text-2xl font-bold text-foreground">Create New Election</h2>
        <Link href="/admin/elections/create">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">+ Create Election</Button>
        </Link>
      </Card>

      {/* Admin Features */}
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="p-6">
          <h3 className="font-bold text-foreground">Election Management</h3>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li>✓ Create elections</li>
            <li>✓ Configure timing</li>
            <li>✓ Manage candidates</li>
            <li>✓ Set eligibility</li>
          </ul>
        </Card>

        <Card className="p-6">
          <h3 className="font-bold text-foreground">Member Management</h3>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li>✓ Approve/reject members</li>
            <li>✓ Toggle eligibility</li>
            <li>✓ View member list</li>
            <li>✓ Monitor activity</li>
          </ul>
        </Card>

        <Card className="p-6">
          <h3 className="font-bold text-foreground">Security & Audit</h3>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li>✓ Audit logs</li>
            <li>✓ Vote tracking</li>
            <li>✓ System monitoring</li>
            <li>✓ Compliance reports</li>
          </ul>
        </Card>
      </div>
    </div>
  )
}
