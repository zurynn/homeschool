"use client";

import { useFormStatus } from "react-dom";

// Shared pending-state submit button for plain (non-useActionState) form
// actions — worksheet generation/grading calls Claude and takes a few
// seconds, so every button that triggers one needs feedback, not just
// useActionState-driven forms like LoginForm's "Logging in…".
export function PendingButton({
  children,
  pendingLabel,
  className,
}: {
  children: React.ReactNode;
  pendingLabel: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? pendingLabel : children}
    </button>
  );
}
