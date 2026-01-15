export interface User {
  _id: string
  voterId: string
  email: string
  passwordHash: string
  firstName: string
  lastName: string
  role: "voter" | "admin" | "auditor"
  isEligible: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Election {
  _id: string
  title: string
  description: string
  startDate: Date
  endDate: Date
  status: "draft" | "active" | "closed" | "archived"
  createdBy: string
  candidates: Candidate[]
  createdAt: Date
  updatedAt: Date
}

export interface Candidate {
  _id: string
  name: string
  position: string
  bio: string
  imageUrl?: string
}

export interface Ballot {
  _id: string
  voterId: string
  electionId: string
  encryptedVote: string
  encryptionNonce: string
  submittedAt: Date
  confirmationCode: string
}

export interface AuditLog {
  _id: string
  userId: string
  action: string
  resourceType: string
  resourceId: string
  timestamp: Date
  metadata: Record<string, any>
}

export interface VoteResult {
  _id: string
  electionId: string
  candidateId: string
  candidateName: string
  voteCount: number
  percentage: number
}
