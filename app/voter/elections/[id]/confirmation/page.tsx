"use client"

import { useSearchParams, useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function ConfirmationPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const confirmationCode = searchParams.get("code")

  return (
    <div className="flex min-h-screen items-center justify-center p-8">
      <Card className="max-w-2xl p-8 text-center">
        <div className="text-6xl">✓</div>
        <h1 className="mt-4 text-4xl font-bold text-accent">Vote Submitted Successfully</h1>
        <p className="mt-4 text-lg text-muted-foreground">Your vote has been securely recorded and encrypted.</p>

        {confirmationCode && (
          <div className="mt-8 rounded-lg bg-muted/50 p-6">
            <p className="text-sm text-muted-foreground">Confirmation Code</p>
            <p className="mt-2 font-mono text-xl font-semibold text-foreground">{confirmationCode}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              Save this code for your records. You can use it to verify your vote was counted.
            </p>
          </div>
        )}

        <div className="mt-8 space-y-4 rounded-lg border border-border bg-card p-6 text-left">
          <p className="font-semibold text-foreground">What happens next?</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>✓ Your vote is encrypted end-to-end</li>
            <li>✓ Your ballot is stored securely</li>
            <li>✓ Results will be published when voting closes</li>
            <li>✓ You can verify results anytime</li>
          </ul>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/voter/dashboard" className="flex-1">
            <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90">Back to Dashboard</Button>
          </Link>
          <Link href="/voter/elections" className="flex-1">
            <Button variant="outline" className="w-full bg-transparent">
              View Elections
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  )
}
