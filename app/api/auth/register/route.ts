import { type NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db"
import { hashPassword, generateVoterId, generateOTP } from "@/lib/auth"
import { sendOTPEmail } from "@/lib/email"

export async function POST(request: NextRequest) {
  try {
    const { email, password, firstName, lastName, role } = await request.json()

    if (!email || !password || !firstName || !lastName || !role) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    if (!["member", "admin"].includes(role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 })
    }

    const { db } = await connectToDatabase()
    const usersCollection = db.collection("users")

    // Check if user already exists
    const existingUser = await usersCollection.findOne({ email })
    if (existingUser) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 })
    }

    // Hash password
    const passwordHash = await hashPassword(password)
    const voterId = generateVoterId()
    const { code: otpCode, expiresAt: otpExpiresAt } = generateOTP()

    // Create user
    const result = await usersCollection.insertOne({
      voterId,
      email,
      passwordHash,
      firstName,
      lastName,
      role: role,
      isEligible: role === "member" ? false : true,
      otpCode,
      otpExpiresAt,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    // Send OTP email
    const emailSent = await sendOTPEmail(email, otpCode, firstName)

    return NextResponse.json(
      {
        message: "User registered successfully",
        voterId,
        userId: result.insertedId,
        emailSent,
      },
      { status: 201 },
    )
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error"
    console.error("Registration error:", errorMessage, error)
    return NextResponse.json(
      { 
        error: "Registration failed",
        details: errorMessage
      }, 
      { status: 500 }
    )
  }
}
