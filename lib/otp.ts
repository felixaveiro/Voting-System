export function generateOTP(): { code: string; expiresAt: Date } {
  const code = Math.floor(100000 + Math.random() * 900000).toString()
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

  return { code, expiresAt }
}

export function verifyOTP(providedCode: string, storedCode: string, expiresAt: Date): boolean {
  if (new Date() > expiresAt) {
    return false
  }
  return providedCode === storedCode
}
