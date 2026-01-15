import { type NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { ObjectId } from "mongodb"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { db } = await connectToDatabase()
    const electionsCollection = db.collection("elections")

    const election = await electionsCollection.findOne({
      _id: new ObjectId(id),
    })

    if (!election) {
      return NextResponse.json({ error: "Election not found" }, { status: 404 })
    }

    return NextResponse.json({
      election: {
        ...election,
        _id: election._id.toString(),
        title: election.title || election.name,
        name: election.name || election.title,
        createdBy: election.createdBy?.toString() || "",
      },
    })
  } catch (error) {
    console.error("Error fetching election:", error)
    return NextResponse.json({ error: "Failed to fetch election" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { title, description, startDate, endDate } = await request.json()

    const { db } = await connectToDatabase()
    const electionsCollection = db.collection("elections")

    const result = await electionsCollection.updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          title,
          name: title,
          description,
          startDate: new Date(startDate),
          endDate: new Date(endDate),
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
      message: "Election updated successfully",
    })
  } catch (error) {
    console.error("Error updating election:", error)
    return NextResponse.json(
      { error: "Failed to update election" },
      { status: 500 }
    )
  }
}
