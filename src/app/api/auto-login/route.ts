import { NextResponse } from "next/server";
import { tryDeviceAutoLogin } from "@/lib/auth";

// Cookie mutations are only allowed in Server Actions and Route Handlers,
// never during a page render — so device auto-login (which sets the
// session cookie) lives here rather than directly in the `/home` page.
export async function GET(request: Request) {
  const session = await tryDeviceAutoLogin();
  return NextResponse.redirect(new URL(session ? "/home" : "/login", request.url));
}
