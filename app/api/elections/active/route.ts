import { type NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"

export async function GET(_request: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    const electionsCollection = db.collection("elections")

    const elections = await electionsCollection
      .find({
        status: { $in: ["active", "draft"] },
      })
      .sort({ createdAt: -1 })
      .toArray()

    return NextResponse.json({
      elections: elections.map((e: any) => ({
        ...e,
        _id: e._id.toString(),
        createdBy: e.createdBy?.toString() || "",
      })),
    })
  } catch (error) {
    console.error("Error fetching elections:", error)
    return NextResponse.json({ error: "Failed to fetch elections" }, { status: 500 })
  }
}
