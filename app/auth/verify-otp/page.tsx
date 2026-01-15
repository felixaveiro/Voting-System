"use client"

import type React from "react"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function VerifyOTPPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const userId = searchParams.get("userId")
  const voterId = searchParams.get("voterId")

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [otpCode, setOtpCode] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!otpCode || !userId) {
      setError("Invalid request")
      return
    }

    setLoading(true)

    try {
      const response = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, otpCode }),
      })

      if (response.ok) {
        // Store user info and redirect
        localStorage.setItem("voterId", voterId || "")
        localStorage.setItem("userId", userId)
        router.push("/voter/dashboard")
      } else {
        const data = await response.json()
        setError(data.error || "Verification failed")
      }
    } catch (err) {
      setError("An error occurred. Please try again.")
      console.error("OTP verification error:", err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <Card className="p-8">
        <h1 className="text-2xl font-bold text-foreground">Verify Your Email</h1>
        <p className="mt-2 text-sm text-muted-foreground">Enter the verification code sent to your email</p>

        {voterId && (
          <div className="mt-4 rounded-md bg-accent/10 p-3 text-sm text-accent">
            <strong>Voter ID:</strong> {voterId}
          </div>
        )}

        {error && <div className="mt-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <Label htmlFor="otpCode" className="text-sm font-semibold text-foreground">
              Verification Code
            </Label>
            <Input
              id="otpCode"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              placeholder="000000"
              maxLength={6}
              className="mt-1"
            />
            <p className="mt-1 text-xs text-muted-foreground">Enter the 6-digit code from your email</p>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="mt-6 w-full bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {loading ? "Verifying..." : "Verify Email"}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          <Link href="/auth/login" className="font-semibold text-primary hover:underline">
            Back to Login
          </Link>
        </p>
      </Card>
    </div>
  )
}
