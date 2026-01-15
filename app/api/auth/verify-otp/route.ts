import { type NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { verifyOTP } from "@/lib/auth"
import { sendWelcomeEmail } from "@/lib/email"
import { ObjectId } from "mongodb"

export async function POST(request: NextRequest) {
  try {
    const { userId, otpCode } = await request.json()

    if (!userId || !otpCode) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const { db } = await connectToDatabase()
    const usersCollection = db.collection("users")

    const user = await usersCollection.findOne({
      _id: new ObjectId(userId),
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const isValid = verifyOTP(otpCode, user.otpCode, user.otpExpiresAt)

    if (!isValid) {
      return NextResponse.json({ error: "Invalid or expired OTP" }, { status: 400 })
    }

    // Mark user as verified
    await usersCollection.updateOne(
      { _id: new ObjectId(userId) },
      {
        $set: {
          isEligible: true,
          otpCode: null,
          otpExpiresAt: null,
          updatedAt: new Date(),
        },
      },
    )

    // Send welcome email
    await sendWelcomeEmail(user.email, user.firstName, user.voterId)

    return NextResponse.json({
      message: "OTP verified successfully",
      verified: true,
    })
  } catch (error) {
    console.error("OTP verification error:", error)
    return NextResponse.json({ error: "Verification failed" }, { status: 500 })
  }
}
