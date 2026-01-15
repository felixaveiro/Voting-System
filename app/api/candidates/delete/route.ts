import { type NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const { candidateId } = await request.json()

    if (!candidateId) {
      return NextResponse.json(
        { error: "Missing candidateId" },
        { status: 400 },
      )
    }

    const { db } = await connectToDatabase()
    const candidatesCollection = db.collection("candidates")

    const result = await candidatesCollection.deleteOne({
      _id: candidateId,
    })

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: "Candidate not found" },
        { status: 404 },
      )
    }

    return NextResponse.json({
      message: "Candidate deleted successfully",
    })
  } catch (error) {
    console.error("Error deleting candidate:", error)
    return NextResponse.json(
      { error: "Failed to delete candidate" },
      { status: 500 },
    )
  }
}
