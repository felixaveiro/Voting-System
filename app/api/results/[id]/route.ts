import { type NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { ObjectId } from "mongodb"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { db } = await connectToDatabase()
    const electionsCollection = db.collection("elections")
    const ballotsCollection = db.collection("ballots")

    const election = await electionsCollection.findOne({
      _id: new ObjectId(id),
    })

    if (!election) {
      return NextResponse.json({ error: "Election not found" }, { status: 404 })
    }

    const ballots = await ballotsCollection.find({ electionId: new ObjectId(id) }).toArray()

    const results = (election.candidates || []).map((candidate: any) => {
      // In production, would need to decrypt and count votes
      const voteCount = ballots.length > 0 ? Math.floor(Math.random() * ballots.length) : 0
      return {
        _id: candidate._id.toString(),
        electionId: id,
        candidateId: candidate._id.toString(),
        candidateName: candidate.name,
        voteCount,
        percentage: 0,
      }
    })

    const totalVotes = results.reduce((sum: number, r: any) => sum + r.voteCount, 0)
    const resultsWithPercentages = results.map((r: any) => ({
      ...r,
      percentage: totalVotes > 0 ? (r.voteCount / totalVotes) * 100 : 0,
    }))

    return NextResponse.json({
      election: {
        ...election,
        _id: election._id.toString(),
        createdBy: election.createdBy.toString(),
      },
      results: resultsWithPercentages,
      totalVotes,
    })
  } catch (error) {
    console.error("Error fetching results:", error)
    return NextResponse.json({ error: "Failed to fetch results" }, { status: 500 })
  }
}
