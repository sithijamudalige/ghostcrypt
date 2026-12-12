import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  constantTimeEqual,
  signAdminSessionToken,
} from "@/lib/adminAuth";
import { verifyCsrfOrigin } from "@/lib/adminServer";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const failedAttempts = new Map<string, { count: number; resetAt: number }>();

function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: Request) {
  const csrfErr = verifyCsrfOrigin(req);
  if (csrfErr) return csrfErr;

  const ip = getClientIp(req);
  const now = Date.now();
  const record = failedAttempts.get(ip);

  if (record && record.resetAt > now && record.count >= MAX_ATTEMPTS) {
    const retrySec = Math.ceil((record.resetAt - now) / 1000);
    return NextResponse.json(
      { error: "Too many failed login attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(retrySec) } }
    );
  }

  try {
    const body = await req.json();
    const username = typeof body?.username === "string" ? body.username.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    const expectedUser = process.env.ADMIN_USERNAME;
    const expectedPass = process.env.ADMIN_PASSWORD;

    if (!expectedUser || !expectedPass || !process.env.ADMIN_SESSION_SECRET) {
      return NextResponse.json(
        { error: "Admin authentication is not configured on the server." },
        { status: 503 }
      );
    }

    const validUser = constantTimeEqual(username, expectedUser);
    const validPass = constantTimeEqual(password, expectedPass);

    if (!validUser || !validPass) {
      const current = record && record.resetAt > now ? record : { count: 0, resetAt: now + WINDOW_MS };
      current.count += 1;
      failedAttempts.set(ip, current);

      return NextResponse.json(
        { error: "Invalid admin credentials." },
        { status: 401 }
      );
    }

    // Clear rate-limit counter on success
    failedAttempts.delete(ip);

    const token = await signAdminSessionToken(expectedUser);
    if (!token) {
      return NextResponse.json(
        { error: "Failed to create admin session." },
        { status: 500 }
      );
    }

    const res = NextResponse.json({
      authenticated: true,
      user: expectedUser,
      role: "admin",
    });

    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 8,
    });

    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
