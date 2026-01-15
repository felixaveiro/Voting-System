import { type NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"

export async function GET(_request: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    const usersCollection = db.collection("users")

    const voters = await usersCollection.find({ role: { $in: ["voter", "member"] } }).sort({ createdAt: -1 }).toArray()

    return NextResponse.json({
      voters: voters.map((v: any) => ({
        ...v,
        _id: v._id.toString(),
      })),
    })
  } catch (error) {
    console.error("Error fetching voters:", error)
    return NextResponse.json({ error: "Failed to fetch voters" }, { status: 500 })
  }
}
