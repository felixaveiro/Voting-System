"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import type { AuditLog } from "@/lib/types"

interface AuditLogDisplay extends AuditLog {
  userName?: string
}

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogDisplay[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState({
    action: "",
    resourceType: "",
    searchTerm: "",
  })

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const params = new URLSearchParams()
        if (filter.action) params.append("action", filter.action)
        if (filter.resourceType) params.append("resourceType", filter.resourceType)
        if (filter.searchTerm) params.append("searchTerm", filter.searchTerm)

        const response = await fetch(`/api/audit/logs?${params.toString()}`)
        if (response.ok) {
          const data = await response.json()
          setLogs(data.logs || [])
        }
      } catch (error) {
        console.error("Failed to fetch audit logs:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchLogs()
  }, [filter])

  const uniqueActions = [...new Set(logs.map((log) => log.action))]
  const uniqueResourceTypes = [...new Set(logs.map((log) => log.resourceType))]

  const filteredLogs = logs.filter((log) => {
    const matchesAction = !filter.action || log.action === filter.action
    const matchesResource = !filter.resourceType || log.resourceType === filter.resourceType
    const matchesSearch =
      !filter.searchTerm ||
      log.userId.toString().includes(filter.searchTerm) ||
      log.action.toLowerCase().includes(filter.searchTerm.toLowerCase())

    return matchesAction && matchesResource && matchesSearch
  })

  const getActionColor = (action: string) => {
    const actionLower = action.toLowerCase()
    if (actionLower.includes("delete")) return "text-destructive"
    if (actionLower.includes("create")) return "text-accent"
    if (actionLower.includes("update")) return "text-primary"
    return "text-muted-foreground"
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground">Audit Logs</h1>
        <p className="mt-2 text-muted-foreground">Track all system activities and maintain transparency</p>
      </div>

      {/* Filters */}
      <Card className="mb-8 p-6">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Filters</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="block text-sm font-semibold text-foreground">Search</label>
            <Input
              placeholder="Search by user ID or action..."
              value={filter.searchTerm}
              onChange={(e) => setFilter({ ...filter, searchTerm: e.target.value })}
              className="mt-2"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-foreground">Action</label>
            <select
              value={filter.action}
              onChange={(e) => setFilter({ ...filter, action: e.target.value })}
              className="mt-2 w-full rounded-md border border-input bg-card px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">All Actions</option>
              {uniqueActions.map((action) => (
                <option key={action} value={action}>
                  {action}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-foreground">Resource Type</label>
            <select
              value={filter.resourceType}
              onChange={(e) => setFilter({ ...filter, resourceType: e.target.value })}
              className="mt-2 w-full rounded-md border border-input bg-card px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">All Resources</option>
              {uniqueResourceTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Logs Table */}
      {loading ? (
        <Card className="p-8 text-center text-muted-foreground">Loading audit logs...</Card>
      ) : filteredLogs.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">No audit logs found</Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-border bg-muted/50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Timestamp</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">User ID</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Action</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Resource Type</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Resource ID</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredLogs
                  .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                  .map((log, index) => (
                    <tr key={index} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-sm font-mono text-foreground">
                        {log.userId.toString().slice(0, 8)}...
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`font-semibold ${getActionColor(log.action)}`}>{log.action}</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        <span className="inline-block rounded-full bg-muted px-2 py-1 text-xs">{log.resourceType}</span>
                      </td>
                      <td className="px-6 py-4 text-sm font-mono text-foreground">
                        {log.resourceId ? log.resourceId.toString().slice(0, 8) : "—"}...
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <details className="cursor-pointer">
                          <summary className="text-primary hover:underline">View</summary>
                          <pre className="mt-2 overflow-auto rounded bg-muted/50 p-2 text-xs text-muted-foreground">
                            {JSON.stringify(log.metadata, null, 2)}
                          </pre>
                        </details>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-border px-6 py-4 text-sm text-muted-foreground">
            Showing {filteredLogs.length} of {logs.length} audit logs
          </div>
        </Card>
      )}
    </div>
  )
}
