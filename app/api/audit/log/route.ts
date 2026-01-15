import { type NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { ObjectId } from "mongodb"

export async function POST(request: NextRequest) {
  try {
    const { userId, action, resourceType, resourceId, metadata } = await request.json()

    if (!userId || !action || !resourceType) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const { db } = await connectToDatabase()
    const auditCollection = db.collection("audit_logs")

    await auditCollection.insertOne({
      userId: new ObjectId(userId),
      action,
      resourceType,
      resourceId: resourceId ? new ObjectId(resourceId) : null,
      timestamp: new Date(),
      metadata: metadata || {},
    })

    return NextResponse.json({
      message: "Audit log created",
    })
  } catch (error) {
    console.error("Audit logging error:", error)
    return NextResponse.json({ error: "Audit logging failed" }, { status: 500 })
  }
}
