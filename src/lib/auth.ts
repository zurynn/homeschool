import "server-only";
import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

const SESSION_COOKIE = "hs_session";
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

// Fully separate from the parent session cookie above so an admin session
// and a parent session can coexist in the same browser without colliding.
const ADMIN_SESSION_COOKIE = "hs_admin_session";
const ADMIN_SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

// Long-lived, non-sensitive cookie remembering which parent "owns" this
// device/browser. Only used to decide whether the child picker can skip
// straight to PIN entry (Parent.requireLoginBeforePicker) — it never grants
// access to the parent admin dashboard on its own.
const DEVICE_COOKIE = "hs_device_parent";
const DEVICE_TTL_MS = 365 * 24 * 60 * 60 * 1000; // 1 year

export function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

// PINs are short (4-6 digits), so use a higher cost factor to compensate
// for the smaller keyspace.
export function hashPin(pin: string) {
  return bcrypt.hash(pin, 12);
}

export function verifyPin(pin: string, hash: string) {
  return bcrypt.compare(pin, hash);
}

export function newToken() {
  return randomBytes(32).toString("hex");
}

/** Create a parent-level session (no child selected yet) and set the cookie. */
export async function createParentSession(parentId: string) {
  const session = await prisma.session.create({
    data: {
      token: newToken(),
      parentId,
      expiresAt: new Date(Date.now() + SESSION_TTL_MS),
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, session.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: session.expiresAt,
  });
  cookieStore.set(DEVICE_COOKIE, parentId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(Date.now() + DEVICE_TTL_MS),
  });

  return session;
}

// A suspended parent must not be eligible: getSession() rejects their
// session, so /home and /api/auto-login would redirect to each other forever.
function canAutoLogin(parent: { status: string; requireLoginBeforePicker: boolean }) {
  return parent.status === "ACTIVE" && !parent.requireLoginBeforePicker;
}

/**
 * If this device is remembered for a parent who has disabled
 * requireLoginBeforePicker, transparently start a parent-level session so
 * the caller can go straight to the child picker.
 */
export async function tryDeviceAutoLogin() {
  const cookieStore = await cookies();
  const parentId = cookieStore.get(DEVICE_COOKIE)?.value;
  if (!parentId) return null;

  const parent = await prisma.parent.findUnique({ where: { id: parentId } });
  if (!parent || !canAutoLogin(parent)) return null;

  return createParentSession(parent.id);
}

/** Read-only check for whether `/api/auto-login` would succeed for this browser. */
export async function isDeviceAutoLoginEligible() {
  const cookieStore = await cookies();
  const parentId = cookieStore.get(DEVICE_COOKIE)?.value;
  if (!parentId) return false;

  const parent = await prisma.parent.findUnique({ where: { id: parentId } });
  return !!parent && canAutoLogin(parent);
}

/** Narrow the current session to a specific child profile after PIN entry. */
export async function attachChildToSession(sessionToken: string, childId: string) {
  return prisma.session.update({
    where: { token: sessionToken },
    data: { childId },
  });
}

export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { token },
    include: { parent: true, child: true },
  });

  if (!session || session.expiresAt < new Date()) {
    return null;
  }

  // A suspended parent loses access immediately, not just at next login —
  // don't wait for the session to expire naturally.
  if (session.parent.status === "DISABLED") {
    return null;
  }

  return session;
}

export async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.session.deleteMany({ where: { token } });
  }
  cookieStore.delete(SESSION_COOKIE);
}

/** Create an admin session (fully separate identity from Parent) and set its own cookie. */
export async function createAdminSession(adminId: string) {
  const session = await prisma.adminSession.create({
    data: {
      token: newToken(),
      adminId,
      expiresAt: new Date(Date.now() + ADMIN_SESSION_TTL_MS),
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, session.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: session.expiresAt,
  });

  return session;
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await prisma.adminSession.findUnique({
    where: { token },
    include: { admin: true },
  });

  if (!session || session.expiresAt < new Date()) {
    return null;
  }

  return session;
}

export async function destroyAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (token) {
    await prisma.adminSession.deleteMany({ where: { token } });
  }
  cookieStore.delete(ADMIN_SESSION_COOKIE);
}
