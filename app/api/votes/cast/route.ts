import { type NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { ObjectId } from "mongodb"
import crypto from "crypto"

function encryptVote(vote: string): { encrypted: string; nonce: string } {
  const nonce = crypto.randomBytes(12).toString("hex")
  const cipher = crypto.createCipheriv(
    "aes-256-gcm",
    crypto.scryptSync(process.env.ENCRYPTION_KEY || "default", "salt", 32),
    Buffer.from(nonce, "hex"),
  )

  let encrypted = cipher.update(vote, "utf8", "hex")
  encrypted += cipher.final("hex")

  return {
    encrypted,
    nonce,
  }
}

function generateConfirmationCode(): string {
  return crypto.randomBytes(8).toString("hex").toUpperCase().slice(0, 16)
}

export async function POST(request: NextRequest) {
  try {
    const { electionId, votes, voterId, userId } = await request.json()

    if (!electionId || !votes || !voterId || !userId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    const { db } = await connectToDatabase()
    const votesCollection = db.collection("votes")
    const ballotsCollection = db.collection("ballots")
    const usersCollection = db.collection("users")

    // Check if user already voted
    const existingVote = await votesCollection.findOne({
      electionId: new ObjectId(electionId),
      voterId,
    })

    if (existingVote) {
      return NextResponse.json(
        { error: "You have already voted in this election" },
        { status: 400 }
      )
    }

    // Verify election exists
    const electionsCollection = db.collection("elections")
    const election = await electionsCollection.findOne({
      _id: new ObjectId(electionId),
    })

    if (!election) {
      return NextResponse.json(
        { error: "Election not found" },
        { status: 404 }
      )
    }

    // Store the votes
    const result = await votesCollection.insertOne({
      electionId: new ObjectId(electionId),
      userId: new ObjectId(userId),
      voterId,
      votes: votes.map((v: any) => ({
        positionId: v.positionId,
        candidateId: v.candidateId,
      })),
      timestamp: new Date(),
      ipAddress: request.headers.get("x-forwarded-for") || "unknown",
    })

    // Also store in ballots collection for compatibility
    const confirmationCode = generateConfirmationCode()
    await ballotsCollection.insertOne({
      voteId: result.insertedId,
      electionId: new ObjectId(electionId),
      voterId,
      confirmationCode,
      timestamp: new Date(),
    })

    // Update user's voted elections
    await usersCollection.updateOne(
      { _id: new ObjectId(userId) },
      {
        $push: {
          votedElections: new ObjectId(electionId),
        },
      }
    )

    return NextResponse.json(
      {
        message: "Vote submitted successfully",
        voteId: result.insertedId.toString(),
        confirmationCode,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Vote casting error:", error)
    return NextResponse.json({ error: "Failed to cast vote" }, { status: 500 })
  }
}
