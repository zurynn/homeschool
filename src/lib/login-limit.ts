import "server-only";
import { createHash } from "crypto";
import { prisma } from "@/lib/prisma";

// Wrong guesses allowed before the first lock, then locks of 1, 2, 4, ...
// minutes up to the cap. PINs get the longer cap because a 4-digit PIN has
// only 10,000 combinations.
const LIMITS = {
  pin: { freeAttempts: 5, maxLockMinutes: 60 },
  parent: { freeAttempts: 10, maxLockMinutes: 15 },
  admin: { freeAttempts: 10, maxLockMinutes: 15 },
} as const;

type LoginKind = keyof typeof LIMITS;

// Failures are forgotten after a day without attempts. Must stay longer than
// every maxLockMinutes, or the cleanup below would lift a lock early.
const FORGET_AFTER_MS = 24 * 60 * 60 * 1000;

// Hashed so the table never stores email addresses people typed in.
function attemptKey(kind: LoginKind, identifier: string) {
  return `${kind}:${createHash("sha256").update(identifier).digest("hex")}`;
}

/**
 * Call before checking a password or PIN. Returns an error message if this
 * login is locked. Otherwise the attempt is counted as a failure up front, in
 * one atomic statement, so parallel guesses can't outrun the limit; call
 * clearLoginAttempts once the password or PIN turns out to be right.
 *
 * Unknown emails are counted too, so a lock doesn't reveal which accounts exist.
 */
export async function countLoginAttempt(kind: LoginKind, identifier: string) {
  const key = attemptKey(kind, identifier);
  const { freeAttempts, maxLockMinutes } = LIMITS[kind];

  await prisma.loginAttempt.deleteMany({
    where: { updatedAt: { lt: new Date(Date.now() - FORGET_AFTER_MS) } },
  });

  // No row comes back when the WHERE clause rejects the update, i.e. locked.
  const counted = await prisma.$queryRaw<{ failures: number }[]>`
    INSERT INTO "LoginAttempt" AS a ("key", "failures", "updatedAt")
    VALUES (${key}, 1, timezone('UTC', now()))
    ON CONFLICT ("key") DO UPDATE SET
      "failures" = a."failures" + 1,
      "lockedUntil" = CASE
        WHEN a."failures" + 1 >= ${freeAttempts}::int THEN
          timezone('UTC', now()) + interval '1 minute' * LEAST(
            ${maxLockMinutes}::int,
            power(2, LEAST(a."failures" + 1 - ${freeAttempts}::int, 10))
          )
      END,
      "updatedAt" = timezone('UTC', now())
    WHERE a."lockedUntil" IS NULL OR a."lockedUntil" <= timezone('UTC', now())
    RETURNING "failures"`;
  if (counted.length > 0) return null;

  const attempt = await prisma.loginAttempt.findUnique({ where: { key } });
  const msLeft = (attempt?.lockedUntil?.getTime() ?? 0) - Date.now();
  const minutes = Math.max(1, Math.ceil(msLeft / 60_000));
  return `Too many tries. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`;
}

export async function clearLoginAttempts(kind: LoginKind, identifier: string) {
  await prisma.loginAttempt.deleteMany({ where: { key: attemptKey(kind, identifier) } });
}
