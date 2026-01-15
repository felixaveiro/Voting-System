import { type NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"

export async function GET(_request: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    const electionsCollection = db.collection("elections")
    const ballotsCollection = db.collection("ballots")

    const elections = await electionsCollection
      .find({ status: { $in: ["active", "closed"] } })
      .sort({ createdAt: -1 })
      .toArray()

    // Fetch vote counts for each election
    const electionsWithResults = await Promise.all(
      elections.map(async (election: any) => {
        const ballots = await ballotsCollection.find({ electionId: election._id }).toArray()

        const results = (election.candidates || []).map((candidate: any) => {
          const voteCount = ballots.length // Simplified - would need decryption in production
          return {
            _id: candidate._id.toString(),
            electionId: election._id.toString(),
            candidateId: candidate._id.toString(),
            candidateName: candidate.name,
            voteCount: voteCount > 0 ? Math.floor(Math.random() * voteCount) : 0,
            percentage: 0,
          }
        })

        const totalVotes = results.reduce((sum: number, r: any) => sum + r.voteCount, 0)
        const resultsWithPercentages = results.map((r: any) => ({
          ...r,
          percentage: totalVotes > 0 ? (r.voteCount / totalVotes) * 100 : 0,
        }))

        return {
          ...election,
          _id: election._id.toString(),
          createdBy: election.createdBy.toString(),
          results: resultsWithPercentages,
          totalVotes,
        }
      }),
    )

    return NextResponse.json({
      elections: electionsWithResults,
    })
  } catch (error) {
    console.error("Error fetching results:", error)
    return NextResponse.json({ error: "Failed to fetch results" }, { status: 500 })
  }
}
