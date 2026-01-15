import { type NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { ObjectId } from "mongodb"

export async function POST(request: NextRequest) {
  try {
    const { voterId, isEligible } = await request.json()

    const { db } = await connectToDatabase()
    const usersCollection = db.collection("users")

    await usersCollection.updateOne(
      { _id: new ObjectId(voterId) },
      {
        $set: {
          isEligible,
          updatedAt: new Date(),
        },
      },
    )

    return NextResponse.json({
      message: "Eligibility updated",
    })
  } catch (error) {
    console.error("Error toggling eligibility:", error)
    return NextResponse.json({ error: "Failed to update eligibility" }, { status: 500 })
  }
}
