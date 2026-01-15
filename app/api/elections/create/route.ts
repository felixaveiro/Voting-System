import { type NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { ObjectId } from "mongodb"

export async function POST(request: NextRequest) {
  try {
    const { title, description, startDate, endDate, positions, createdBy } = await request.json()

    if (!title || !startDate || !endDate || !createdBy) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const { db } = await connectToDatabase()
    const electionsCollection = db.collection("elections")

    // Validate createdBy is a valid ObjectId
    let createdByObjectId
    try {
      createdByObjectId = new ObjectId(createdBy)
    } catch (e) {
      return NextResponse.json({ error: "Invalid user ID format" }, { status: 400 })
    }

    const result = await electionsCollection.insertOne({
      title,
      name: title,
      description,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      status: "draft",
      createdBy: createdByObjectId,
      positions: (positions || []).map((p: any) => ({
        _id: new ObjectId(),
        name: p.name,
        description: p.description,
        candidates: (p.candidates || []).map((c: any) => ({
          _id: new ObjectId(),
          name: c.name,
          bio: c.bio,
        })),
      })),
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    return NextResponse.json(
      {
        message: "Election created successfully",
        electionId: result.insertedId.toString(),
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Election creation error:", error)
    return NextResponse.json({ error: "Election creation failed" }, { status: 500 })
  }
}
