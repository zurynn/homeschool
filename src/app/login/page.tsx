import Link from "next/link";
import { isDeviceAutoLoginEligible } from "@/lib/auth";
import { LoginForm } from "@/components/LoginForm";

export default async function LoginPage() {
  const pinShortcutAvailable = await isDeviceAutoLoginEligible();

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <div
        className="relative flex flex-none flex-col justify-between overflow-hidden px-7 py-9 text-white md:w-[44%] md:px-14 md:py-13"
        style={{
          background: "radial-gradient(120% 130% at 15% 0%, #2C3652, var(--ink) 55%)",
        }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-[200px] -top-[180px] h-[520px] w-[520px] rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(232,162,61,0.16), transparent 70%)",
          }}
        />

        <div className="relative z-10 font-display text-xl font-bold">
          Zurynn<span className="text-waypoint">.</span>
        </div>

        <div className="relative z-10 max-w-[360px]">
          <h1 className="mb-3.5 font-display text-[38px] font-semibold leading-[1.12]">
            Welcome back.
          </h1>
          <p className="text-[15px] leading-[1.6] text-[#AEB7C8]">
            Your family&apos;s plan remembers exactly where you left off — for you, and for
            them.
          </p>
        </div>

        <div className="relative z-10 text-[12.5px] text-[#7E88A0]">
          No ads · Nothing about your kids for sale · Ever
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center bg-paper px-8 py-12">
        <div className="w-full max-w-[380px]">
          <h2 className="mb-2 font-display text-[27px] font-semibold">Log in to Zurynn Home</h2>
          <p className="mb-8 text-sm leading-relaxed text-slate">
            Your family&apos;s dashboard — progress, plans, and every kid in one place.
          </p>

          <LoginForm />

          {pinShortcutAvailable && (
            <>
              <div className="my-7 flex items-center gap-3.5 text-xs font-semibold text-slate">
                <span className="h-px flex-1 bg-rule" />
                or
                <span className="h-px flex-1 bg-rule" />
              </div>

              <Link
                href="/api/auto-login"
                className="flex w-full items-center justify-center gap-2.5 rounded-pill border-[1.5px] border-rule bg-white py-3 text-sm font-bold text-ink transition-colors hover:border-sun"
              >
                <span className="h-2 w-2 rounded-full bg-sun" />
                Just here to play? Enter your PIN
              </Link>
            </>
          )}

          <p className="mt-8 text-center text-[13.5px] text-slate">
            New to Zurynn?{" "}
            <Link href="/signup" className="font-bold text-waypoint hover:underline">
              Start your family&apos;s Zurynn →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
