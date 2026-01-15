"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function VotingConfirmationPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="max-w-md p-8">
        <div className="text-center">
          <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-green-500/20 flex items-center justify-center">
            <span className="text-3xl">✓</span>
          </div>

          <h1 className="text-3xl font-bold text-foreground">Vote Submitted</h1>
          <p className="mt-4 text-muted-foreground">
            Your vote has been successfully recorded and encrypted. Thank you for participating in this election.
          </p>

          <div className="mt-6 rounded-lg bg-muted p-4">
            <p className="text-sm font-semibold text-muted-foreground">YOUR VOTE IS SECURE</p>
            <p className="mt-2 text-xs text-muted-foreground">
              Your ballot has been encrypted end-to-end. No one can link your identity to your vote.
            </p>
          </div>

          <div className="mt-8 space-y-3">
            <Link href="/member/elections" className="block">
              <Button className="w-full">Back to Elections</Button>
            </Link>
            <Link href="/member/results" className="block">
              <Button variant="outline" className="w-full">
                View Results
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  )
}
