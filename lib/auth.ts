import { NextRequest } from "next/server";

// Fail closed: without ADMIN_PASSCODE set in the environment,
// no passcode is valid and every admin write is rejected.
const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || "";

export function verifyAdmin(request: NextRequest): boolean {
  if (!ADMIN_PASSCODE) return false;
  const authHeader = request.headers.get("x-admin-key") || request.headers.get("authorization");
  if (!authHeader) return false;

  const key = authHeader.replace(/^Bearer\s+/i, "").trim();
  return key.length > 0 && key === ADMIN_PASSCODE;
}

export function getAdminPasscode(): string {
  return ADMIN_PASSCODE;
}
