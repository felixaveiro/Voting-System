import { type NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"

export async function GET() {
  try {
    const { db } = await connectToDatabase()
    const candidatesCollection = db.collection("candidates")

    const candidates = await candidatesCollection.find({}).toArray()

    return NextResponse.json({
      candidates: candidates.map((doc: any) => ({
        _id: doc._id.toString(),
        name: doc.name,
        electionId: doc.electionId,
        partyAffiliation: doc.partyAffiliation,
        bio: doc.bio,
        createdAt: doc.createdAt,
      })),
    })
  } catch (error) {
    console.error("Error fetching candidates:", error)
    return NextResponse.json(
      { error: "Failed to fetch candidates" },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name, electionId, partyAffiliation, bio } = await request.json()

    if (!name || !electionId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      )
    }

    const { db } = await connectToDatabase()
    const candidatesCollection = db.collection("candidates")

    const result = await candidatesCollection.insertOne({
      name,
      electionId,
      partyAffiliation: partyAffiliation || "",
      bio: bio || "",
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    return NextResponse.json(
      {
        message: "Candidate created successfully",
        candidateId: result.insertedId,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Error creating candidate:", error)
    return NextResponse.json(
      { error: "Failed to create candidate" },
      { status: 500 },
    )
  }
}
