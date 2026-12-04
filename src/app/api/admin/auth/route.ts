import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_COOKIE_NAME,
  getAdminSession,
  hashPassword,
  signSession,
} from "@/lib/auth";

export async function GET() {
  const session = getAdminSession();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user: session });
}

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    const user = await prisma.user.findUnique({
      where: { email: String(email || "").toLowerCase().trim() },
    });

    if (!user || user.passwordHash !== hashPassword(String(password || ""))) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const token = signSession({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role as "OWNER" | "MANAGER" | "FRONTDESK",
    });

    const res = NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(ADMIN_COOKIE_NAME);
  return res;
}
