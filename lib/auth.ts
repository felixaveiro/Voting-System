import bcrypt from "bcryptjs"
import { generateOTP, verifyOTP } from "./otp"

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export function generateVoterId(): string {
  return "VTR-" + Math.random().toString(36).substring(2, 15).toUpperCase()
}

export { generateOTP, verifyOTP }
