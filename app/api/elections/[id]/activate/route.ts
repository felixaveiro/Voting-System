import { type NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { ObjectId } from "mongodb"

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const electionId = id

    if (!ObjectId.isValid(electionId)) {
      return NextResponse.json(
        { error: "Invalid election ID" },
        { status: 400 }
      )
    }

    const { db } = await connectToDatabase()
    const electionsCollection = db.collection("elections")

    const result = await electionsCollection.updateOne(
      { _id: new ObjectId(electionId) },
      {
        $set: {
          status: "active",
          updatedAt: new Date(),
        },
      }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: "Election not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      message: "Election activated successfully",
    })
  } catch (error) {
    console.error("Error activating election:", error)
    return NextResponse.json(
      { error: "Failed to activate election" },
      { status: 500 }
    )
  }
}
