import { type NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const action = searchParams.get("action")
    const resourceType = searchParams.get("resourceType")
    const searchTerm = searchParams.get("searchTerm")

    const { db } = await connectToDatabase()
    const auditCollection = db.collection("audit_logs")

    // Build filter
    const filter: any = {}
    if (action) filter.action = action
    if (resourceType) filter.resourceType = resourceType
    if (searchTerm) {
      filter.$or = [
        { action: { $regex: searchTerm, $options: "i" } },
        { userId: { $regex: searchTerm, $options: "i" } },
      ]
    }

    const logs = await auditCollection.find(filter).sort({ timestamp: -1 }).limit(1000).toArray()

    return NextResponse.json({
      logs: logs.map((log: any) => ({
        ...log,
        _id: log._id.toString(),
        userId: log.userId.toString(),
        resourceId: log.resourceId ? log.resourceId.toString() : null,
      })),
    })
  } catch (error) {
    console.error("Error fetching audit logs:", error)
    return NextResponse.json({ error: "Failed to fetch audit logs" }, { status: 500 })
  }
}
