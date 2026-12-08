// The SDK rejects with a BSStateError carrying the server's own code; anything else has none.
export function errorCode(error: unknown): string {
  if (error !== null && typeof error === "object" && "code" in error) return String(error.code);
  return error instanceof Error ? error.message : String(error);
}
