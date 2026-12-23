import "server-only";
import { Resend } from "resend";

// Constructed lazily, not at module scope — the Resend constructor throws
// immediately if the API key is missing, which would crash every route that
// imports this module (even ones that never send email) at build/import
// time whenever RESEND_API_KEY isn't set yet in .env.
function getResendClient() {
  return new Resend(process.env.RESEND_API_KEY);
}

export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  const resend = getResendClient();
  // Resend reports API failures in `error` rather than throwing, so surface
  // them here for the caller's try/catch to log.
  const { error } = await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev",
    to,
    subject: "Reset your Zurynn Homeschooler password",
    text: `Reset your password: ${resetUrl}\n\nThis link expires in 1 hour. If you didn't request this, you can ignore this email.`,
  });
  if (error) throw new Error(`Resend: ${error.name}: ${error.message}`);
}
