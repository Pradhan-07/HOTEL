import crypto from "crypto";
import { cookies } from "next/headers";

const SECRET = process.env.ADMIN_JWT_SECRET || "toppers-corner-mount-abu-demo-secret-2026";
export const ADMIN_COOKIE_NAME = "htc_admin_session";

export interface AdminSession {
  id: string;
  name: string;
  email: string;
  role: "OWNER" | "MANAGER" | "FRONTDESK";
  exp: number;
}

export function hashPassword(pw: string): string {
  return crypto.createHash("sha256").update(pw + "htc_salt_2026").digest("hex");
}

export function signSession(payload: Omit<AdminSession, "exp">): string {
  const full: AdminSession = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const b64 = Buffer.from(JSON.stringify(full)).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(b64).digest("base64url");
  return `${b64}.${sig}`;
}

export function verifySession(token: string | undefined): AdminSession | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [b64, sig] = parts;
  const expected = crypto.createHmac("sha256", SECRET).update(b64).digest("base64url");
  if (sig !== expected) return null;
  try {
    const parsed = JSON.parse(Buffer.from(b64, "base64url").toString("utf8")) as AdminSession;
    if (parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function getAdminSession(): AdminSession | null {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    return verifySession(token);
  } catch {
    return null;
  }
}
