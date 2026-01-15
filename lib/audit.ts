export async function logAuditEvent(
  userId: string,
  action: string,
  resourceType: string,
  resourceId?: string,
  metadata?: Record<string, any>,
): Promise<void> {
  try {
    await fetch("/api/audit/log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        action,
        resourceType,
        resourceId,
        metadata: metadata || {},
      }),
    })
  } catch (error) {
    console.error("Failed to log audit event:", error)
  }
}
