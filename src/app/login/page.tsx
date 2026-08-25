import Image from "next/image";
import Link from "next/link";
import { LoginForm } from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <div className="relative flex flex-none flex-col justify-between overflow-hidden px-7 py-9 text-white md:w-[44%] md:min-h-screen md:px-14 md:py-13">
        <Image
          src="/images/subjects/language-writing-coloring.jpg"
          alt=""
          fill
          priority
          className="object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(155deg, var(--ink) 10%, var(--xp) 115%)",
            mixBlendMode: "multiply",
            opacity: 0.86,
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(0deg, rgba(20,15,5,0.55) 0%, rgba(20,15,5,0.05) 45%, rgba(20,15,5,0.25) 100%)",
          }}
        />

        <div className="relative z-10 font-display text-xl font-bold">
          Zurynn<span className="text-sun">.</span>
        </div>

        <div className="relative z-10 max-w-[380px]">
          <h1 className="mb-3.5 font-display text-[42px] font-semibold leading-[1.1]">
            Welcome back.
          </h1>
          <p className="text-[15.5px] leading-[1.6] text-white/88">
            Your family&apos;s plan remembers exactly where you left off — for you, and for
            them.
          </p>
        </div>

        <div className="relative z-10 text-[12.5px] text-white/75">
          No ads · Nothing about your kids for sale · Ever
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center bg-paper px-8 py-12">
        <div className="w-full max-w-[380px]">
          <h2 className="mb-2.5 font-display text-[30px] font-semibold">Log in to Zurynn Home</h2>
          <p className="mb-9 text-[14.5px] leading-relaxed text-slate">
            Your family&apos;s dashboard — progress, plans, and every kid in one place.
          </p>

          <LoginForm />

          <p className="mt-7 text-center text-[13.5px] text-slate">
            New to Zurynn?{" "}
            <Link href="/signup" className="font-bold text-waypoint hover:underline">
              Start your family&apos;s Zurynn →
            </Link>
          </p>
          <p className="mt-3.5 text-center text-[12.5px] text-slate">
            Just here to play?{" "}
            <Link
              href="/api/auto-login"
              className="font-semibold text-slate underline decoration-rule hover:text-ink"
            >
              Enter your PIN →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
