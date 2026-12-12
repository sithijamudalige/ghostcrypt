import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/adminServer";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({
    authenticated: true,
    user: session.sub,
    role: session.role,
  });
}
