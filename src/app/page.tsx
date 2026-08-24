import Link from "next/link";
import { getSession } from "@/lib/auth";
import { SubjectPhoto, SubjectPhotoAccent } from "@/components/SubjectPhoto";

const homeFeatures: [string, string][] = [
  ["One dashboard, every kid.", "See all their progress without switching apps or logins."],
  [
    "Built from real expectations.",
    "Every lesson traces back to a specific Ontario curriculum expectation.",
  ],
  ["Reports that say something.", "Where each child is strong, and where they need another pass."],
  ["Multi-child, by design.", "Separate profiles, separate pace, one place to check in."],
];

const worldFeatures: [string, string][] = [
  ["A world that remembers you.", "Pick up exactly where you left off on the map."],
  ["Lessons in disguise.", "Quizzes become quests, obstacles, and destinations."],
  ["XP, stars, and a shop.", "Motivation that's built in, not bolted on."],
  ["Their own PIN, their own world.", "No digging through a parent's account to start playing."],
];

const curriculumSubjects = [
  "Mathematics",
  "Language",
  "Science & Technology",
  "Social Studies",
  "The Arts",
  "Core French",
  "Health & PE",
];

export default async function LandingPage() {
  const session = await getSession();
  const authedHref = session?.childId ? "/kid" : session ? "/home" : null;

  return (
    <div className="bg-paper text-ink">
      <nav className="sticky top-0 z-50 border-b border-rule bg-paper/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1140px] items-center justify-between px-8 py-[18px]">
          <div className="font-display text-xl font-bold">
            Zurynn<span className="text-waypoint">.</span>
          </div>
          <div className="hidden items-center gap-[30px] text-sm font-semibold text-slate md:flex">
            <a href="#how" className="hover:text-ink">
              How it works
            </a>
            <a href="#curriculum" className="hover:text-ink">
              Curriculum
            </a>
            <a href="#real-learning" className="hover:text-ink">
              Real learning
            </a>
            <a href="#world" className="hover:text-ink">
              Zurynn World
            </a>
          </div>
          <div className="flex items-center gap-[18px]">
            {authedHref ? (
              <Link
                href={authedHref}
                className="rounded-pill bg-ink px-[22px] py-3 text-sm font-bold text-white transition-colors hover:bg-[#33405a]"
              >
                Go to Zurynn
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-sm font-semibold text-slate hover:text-ink">
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="rounded-pill bg-ink px-[22px] py-3 text-sm font-bold text-white transition-colors hover:bg-[#33405a]"
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <section className="pt-16 md:pt-[76px]">
        <div className="mx-auto max-w-[1140px] px-8">
          <div className="mx-auto max-w-[640px] text-center">
            <div className="mb-3.5 text-xs font-bold uppercase tracking-[0.09em] text-waypoint">
              Ontario-aligned homeschooling, built for real families
            </div>
            <h1 className="font-display text-[36px] font-bold leading-[1.08] tracking-[-0.01em] md:text-[50px]">
              Plan it like a parent.
              <br />
              Play it like an adventure.
            </h1>
            <p className="mx-auto mt-5 max-w-[520px] text-[17.5px] leading-[1.6] text-slate">
              Zurynn turns Ontario curriculum expectations into today&apos;s lesson — then turns
              that lesson into a world your kids actually want to explore.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-[22px]">
              <Link
                href="/signup"
                className="rounded-pill bg-waypoint px-[22px] py-3 text-sm font-bold text-white transition-colors hover:bg-[#d18f2f]"
              >
                Start your family&apos;s Zurynn →
              </Link>
              <a
                href="#how"
                className="border-b-[1.5px] border-waypoint pb-0.5 text-sm font-semibold"
              >
                See how it works
              </a>
            </div>
            <div className="mt-5 text-[12.5px] text-slate">
              No ads · Nothing about your kids for sale · Built by a homeschool educator
            </div>
          </div>

          <div className="relative mt-16 grid overflow-hidden rounded-md shadow-[0_20px_60px_-25px_rgba(35,43,59,0.35)] md:grid-cols-2">
            <div className="relative bg-white p-8 md:p-[42px]">
              <div className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-slate">
                Zurynn Home
              </div>
              <div className="mb-[22px] font-display text-[22px] font-bold">This week</div>

              <div className="mb-4 flex items-center gap-3.5">
                <div className="flex h-[38px] w-[38px] flex-shrink-0 items-center justify-center rounded-full bg-meadow text-[13px] font-bold text-white">
                  M
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-bold">Maya · Grade 3</div>
                  <div className="mt-px text-[11.5px] text-slate">Fractions · Stage 6 of 10</div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-pill bg-rule">
                    <div className="h-full rounded-pill bg-meadow" style={{ width: "64%" }} />
                  </div>
                </div>
                <div className="flex-shrink-0 rounded-pill bg-xp px-2.5 py-1 text-[10.5px] font-bold text-white">
                  142 XP
                </div>
              </div>

              <div className="flex items-center gap-3.5">
                <div className="flex h-[38px] w-[38px] flex-shrink-0 items-center justify-center rounded-full bg-sky text-[13px] font-bold text-white">
                  T
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-bold">Theo · Grade 1</div>
                  <div className="mt-px text-[11.5px] text-slate">Counting · Stage 3 of 10</div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-pill bg-rule">
                    <div className="h-full rounded-pill bg-sky" style={{ width: "30%" }} />
                  </div>
                </div>
                <div className="flex-shrink-0 rounded-pill bg-xp px-2.5 py-1 text-[10.5px] font-bold text-white">
                  58 XP
                </div>
              </div>

              <div className="mt-[18px] border-t border-rule pt-4 text-xs text-slate">
                <strong className="text-ink">3 lessons</strong> completed today · both kids on
                pace
              </div>
            </div>

            <svg
              className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-[60px] -translate-x-1/2 md:block"
              viewBox="0 0 60 380"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="seamGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#C7C0B0" />
                  <stop offset="100%" stopColor="#E8A23D" />
                </linearGradient>
              </defs>
              <line
                x1="30"
                y1="10"
                x2="30"
                y2="370"
                stroke="url(#seamGrad)"
                strokeWidth="3"
                strokeDasharray="1 11"
                strokeLinecap="round"
              />
              <circle cx="30" cy="90" r="3.5" fill="#B8B0A0" />
              <circle cx="30" cy="210" r="4.5" fill="#E8A23D" />
              <circle cx="30" cy="330" r="7" fill="#F5A623" stroke="#fff" strokeWidth="2.5" />
            </svg>

            <div
              className="relative p-8 font-body-kid md:p-[42px]"
              style={{ background: "linear-gradient(165deg,#FFF3D6,#FDE3A6)" }}
            >
              <div
                className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.08em]"
                style={{ color: "#8A5A00" }}
              >
                Zurynn World
              </div>
              <div
                className="mb-[22px] font-display-kid text-[22px] font-semibold"
                style={{ color: "#5A3600" }}
              >
                Let&apos;s go!
              </div>
              <svg viewBox="0 0 300 190" width="100%" height="190">
                <path
                  d="M10,150 Q60,110 100,130 T180,90 T270,50"
                  fill="none"
                  stroke="#C67D0F"
                  strokeWidth="4"
                  strokeDasharray="1 10"
                  strokeLinecap="round"
                  opacity="0.55"
                />
                <circle cx="10" cy="150" r="15" fill="#D8CBA5" />
                <text x="10" y="156" fontSize="15" textAnchor="middle">
                  🐫
                </text>
                <circle cx="100" cy="130" r="16" fill="#F5A623" stroke="#fff" strokeWidth="2" />
                <text x="100" y="136" fontSize="16" textAnchor="middle">
                  🌴
                </text>
                <circle
                  cx="180"
                  cy="90"
                  r="19"
                  fill="#F5A623"
                  stroke="#fff"
                  strokeWidth="3"
                  className="origin-center animate-pulse"
                />
                <text x="180" y="97" fontSize="18" textAnchor="middle">
                  🏖
                </text>
                <circle cx="270" cy="50" r="14" fill="#D8CBA5" opacity="0.7" />
                <text x="270" y="56" fontSize="14" textAnchor="middle">
                  ⛰️
                </text>
              </svg>
              <div className="mt-5 text-[13px] font-extrabold" style={{ color: "#5A3600" }}>
                ⭐ 14 stars earned
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how" className="py-[88px]">
        <div className="mx-auto max-w-[940px] px-8">
          <div className="mx-auto mb-14 max-w-[520px] text-center">
            <div className="mb-3.5 text-xs font-bold uppercase tracking-[0.09em] text-waypoint">
              How it works
            </div>
            <h2 className="font-display text-[32px] font-semibold">
              Three steps, every school day
            </h2>
          </div>
          <div className="grid gap-9 md:grid-cols-3">
            <div>
              <div className="mb-3 font-display text-[15px] font-bold text-waypoint">01</div>
              <h3 className="mb-2.5 text-lg font-semibold">Tell us about your child</h3>
              <p className="text-sm leading-[1.6] text-slate">
                Grade, pace, and what they&apos;re working on — set up once per profile, adjust
                any time.
              </p>
            </div>
            <div>
              <div className="mb-3 font-display text-[15px] font-bold text-waypoint">02</div>
              <h3 className="mb-2.5 text-lg font-semibold">Zurynn builds today&apos;s lesson</h3>
              <p className="text-sm leading-[1.6] text-slate">
                Pulled straight from Ontario curriculum expectations, generated fresh — never the
                same worksheet twice.
              </p>
            </div>
            <div>
              <div className="mb-3 font-display text-[15px] font-bold text-waypoint">03</div>
              <h3 className="mb-2.5 text-lg font-semibold">Your child plays it through</h3>
              <p className="text-sm leading-[1.6] text-slate">
                Same lesson, a different door — a map, a quiz, and a reason to keep going.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-rule bg-white py-[88px]">
        <div className="mx-auto max-w-[1140px] px-8">
          <div className="mx-auto mb-14 max-w-[560px] text-center">
            <div className="mb-3.5 text-xs font-bold uppercase tracking-[0.09em] text-waypoint">
              Two experiences. One trail.
            </div>
            <h2 className="font-display text-[32px] font-semibold">
              Everything a parent needs to trust it.
              <br />
              Everything a kid needs to love it.
            </h2>
          </div>
          <div className="grid items-start gap-9 md:grid-cols-[1fr_auto_1fr] md:gap-0">
            <div className="md:px-9">
              <span className="mb-5 inline-block rounded-pill bg-ink px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                Zurynn Home
              </span>
              <h3 className="mb-5 font-display text-xl font-semibold">For the parent</h3>
              {homeFeatures.map(([title, body]) => (
                <div key={title} className="mb-[18px] flex items-start gap-3">
                  <div className="mt-[7px] h-[7px] w-[7px] flex-shrink-0 rounded-full bg-meadow" />
                  <p className="m-0 text-sm leading-[1.55] text-slate">
                    <span className="text-[14.5px] font-bold text-ink">{title}</span>
                    <br />
                    {body}
                  </p>
                </div>
              ))}
            </div>

            <div className="hidden w-[70px] md:block">
              <svg width="70" height="440" viewBox="0 0 70 440">
                <defs>
                  <linearGradient id="sfGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C7C0B0" />
                    <stop offset="100%" stopColor="#F5A623" />
                  </linearGradient>
                </defs>
                <line
                  x1="35"
                  y1="10"
                  x2="35"
                  y2="430"
                  stroke="url(#sfGrad)"
                  strokeWidth="3"
                  strokeDasharray="1 11"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <div className="md:px-9">
              <span
                className="mb-5 inline-block rounded-pill px-3 py-1 text-[11px] font-bold uppercase tracking-wide"
                style={{ background: "var(--sun)", color: "#4A2600" }}
              >
                Zurynn World
              </span>
              <h3
                className="mb-5 font-display-kid text-xl font-semibold"
                style={{ color: "#8A4B00" }}
              >
                For the kid
              </h3>
              {worldFeatures.map(([title, body]) => (
                <div key={title} className="mb-[18px] flex items-start gap-3">
                  <div className="mt-[7px] h-[9px] w-[9px] flex-shrink-0 rounded-full bg-sun" />
                  <p className="m-0 text-sm leading-[1.55] text-slate">
                    <span className="font-body-kid text-[15px] font-extrabold text-ink">
                      {title}
                    </span>
                    <br />
                    {body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="curriculum" className="py-[88px] text-center">
        <div className="mx-auto max-w-[700px] px-8">
          <div className="mb-3.5 text-xs font-bold uppercase tracking-[0.09em] text-waypoint">
            The backbone
          </div>
          <h2 className="font-display text-[30px] font-semibold">
            Grounded in the Ontario curriculum — not guesswork
          </h2>
          <p className="mt-4 text-[15px] leading-[1.65] text-slate">
            Every lesson Zurynn generates traces back to a specific Ontario Ministry of Education
            expectation. Where one curriculum falls short, we borrow the strongest parts of
            others — Singapore Math&apos;s number sense, Orton-Gillingham&apos;s structured
            phonics — but the destination is always the same Ministry document.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-2.5">
            {curriculumSubjects.map((subject) => (
              <span
                key={subject}
                className="rounded-pill border-[1.5px] border-rule bg-paper px-4 py-2 text-[13px] font-semibold"
              >
                {subject}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section id="real-learning" className="bg-white py-[88px]">
        <div className="mx-auto max-w-[1140px] px-8">
          <div className="mx-auto mb-12 max-w-[560px] text-center">
            <div className="mb-3.5 text-xs font-bold uppercase tracking-[0.09em] text-waypoint">
              Proof, not promises
            </div>
            <h2 className="font-display text-[30px] font-semibold">
              Real learning, already happening
            </h2>
            <p className="mt-3 text-[15px] text-slate">
              Every photo below is a real family, not stock and not staged.
            </p>
          </div>

          <div className="mx-auto flex max-w-[920px] flex-col gap-3.5 md:flex-row">
            <SubjectPhoto
              src="/images/subjects/science-nature-harvest.jpg"
              alt="Two kids holding freshly harvested garlic in the garden"
              wash="linear-gradient(160deg,#232B3B,#3F7856)"
              tag="Science & Technology"
              caption="Harvest & plant science"
            />
            <SubjectPhoto
              src="/images/subjects/math-counting-sort.jpg"
              alt="Child sorting Skittles candy into rows by colour"
              wash="linear-gradient(160deg,#232B3B,#4A90E2)"
              tag="Mathematics"
              caption="Counting & sorting"
            />
            <SubjectPhoto
              src="/images/subjects/language-reading-storycard.jpg"
              alt="Child reading a story prompt card by a window"
              wash="linear-gradient(160deg,#232B3B,#D9694A)"
              tag="Language"
              caption="Reading & comprehension"
            />
          </div>

          <div className="mx-auto mt-4 flex max-w-[920px] flex-col gap-4 md:flex-row">
            <SubjectPhotoAccent
              src="/images/subjects/healthpe-active-living.jpg"
              alt="Girl smiling and giving a peace sign at gymnastics"
              title="Movement counts too"
              body="Health & PE gets logged the same as any worksheet."
            />
            <SubjectPhotoAccent
              src="/images/subjects/language-writing-coloring.jpg"
              alt="Child colouring a worksheet with a marker"
              title="Writing starts young"
              body="Every marker stroke is expression practice, tracked from the start."
            />
          </div>
        </div>
      </section>

      <section
        id="world"
        className="py-[88px]"
        style={{ background: "linear-gradient(180deg,#FFFDF8,#FFF3D6)" }}
      >
        <div className="mx-auto grid max-w-[1140px] items-center gap-14 px-8 md:grid-cols-[0.85fr_1.15fr]">
          <div>
            <div className="mb-3.5 text-xs font-bold uppercase tracking-[0.09em] text-waypoint">
              A peek inside
            </div>
            <h2 className="font-display text-[30px] font-semibold">
              Same curriculum.
              <br />A completely different door.
            </h2>
            <p className="mt-4 max-w-[400px] text-[15px] leading-[1.65] text-slate">
              Behind every destination on the map is a real Ontario expectation. Your child just
              sees a desert, a jungle, and a mountain pass.
            </p>
          </div>
          <div className="rounded-kid bg-white p-3.5 shadow-[0_16px_40px_-20px_rgba(90,54,0,0.35)]">
            <svg viewBox="0 0 640 220" width="100%" height="220">
              <defs>
                <linearGradient id="zoneGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#EAD9A8" />
                  <stop offset="28%" stopColor="#CDE9C7" />
                  <stop offset="55%" stopColor="#C9E6F5" />
                  <stop offset="78%" stopColor="#D6DEE6" />
                  <stop offset="100%" stopColor="#232B4A" />
                </linearGradient>
              </defs>
              <rect x="0" y="0" width="640" height="220" rx="16" fill="url(#zoneGrad)" />
              <path
                d="M30,170 Q120,120 190,150 T340,110 T480,90 T600,50"
                fill="none"
                stroke="#B8791F"
                strokeWidth="5"
                strokeDasharray="1 12"
                strokeLinecap="round"
                opacity="0.6"
              />

              <circle cx="30" cy="170" r="20" fill="#F5A623" stroke="#fff" strokeWidth="3" />
              <text x="30" y="177" fontSize="19" textAnchor="middle">
                🐫
              </text>
              <text
                x="30"
                y="205"
                fontSize="11"
                textAnchor="middle"
                fill="#5A3E1B"
                fontFamily="Nunito, sans-serif"
                fontWeight="700"
              >
                Cairo
              </text>

              <circle cx="190" cy="150" r="18" fill="#fff" stroke="#5AAF5A" strokeWidth="3" />
              <text x="190" y="157" fontSize="17" textAnchor="middle">
                🌴
              </text>
              <text
                x="190"
                y="185"
                fontSize="11"
                textAnchor="middle"
                fill="#2E5A38"
                fontFamily="Nunito, sans-serif"
                fontWeight="700"
              >
                Jungle Trek
              </text>

              <circle
                cx="340"
                cy="110"
                r="21"
                fill="#F5A623"
                stroke="#fff"
                strokeWidth="3"
                className="origin-center animate-pulse"
              />
              <text x="340" y="117" fontSize="19" textAnchor="middle">
                🏖️
              </text>
              <text
                x="340"
                y="146"
                fontSize="11"
                textAnchor="middle"
                fill="#5A3E1B"
                fontFamily="Nunito, sans-serif"
                fontWeight="700"
              >
                Sunny Beach
              </text>

              <circle cx="480" cy="90" r="17" fill="#AEB9C4" opacity="0.85" />
              <text x="480" y="97" fontSize="16" textAnchor="middle">
                ⛰️
              </text>
              <text
                x="480"
                y="122"
                fontSize="11"
                textAnchor="middle"
                fill="#3E4550"
                fontFamily="Nunito, sans-serif"
                fontWeight="700"
              >
                Icy Peaks
              </text>

              <circle cx="600" cy="50" r="16" fill="#3A4470" opacity="0.9" />
              <text x="600" y="57" fontSize="15" textAnchor="middle">
                🚀
              </text>
              <text
                x="600"
                y="82"
                fontSize="11"
                textAnchor="middle"
                fill="#E4E8F5"
                fontFamily="Nunito, sans-serif"
                fontWeight="700"
              >
                World Summit
              </text>

              <circle cx="560" cy="30" r="1.5" fill="#fff" opacity="0.8" />
              <circle cx="590" cy="20" r="1" fill="#fff" opacity="0.6" />
              <circle cx="620" cy="35" r="1.5" fill="#fff" opacity="0.7" />
            </svg>
          </div>
        </div>
      </section>

      <section id="get-started" className="bg-ink py-[88px] text-center text-white">
        <div className="mx-auto max-w-[1140px] px-8">
          <h2 className="font-display text-[34px] font-semibold text-white">
            Start your family&apos;s Zurynn
          </h2>
          <p className="mx-auto mt-4 max-w-[480px] text-[15.5px] leading-[1.6]" style={{ color: "#B9C0CC" }}>
            No ads, ever. Nothing about your kids for sale. Just their progress, mapped out for
            you — and an adventure worth finishing, for them.
          </p>
          <Link
            href="/signup"
            className="mt-8 inline-block rounded-pill bg-waypoint px-7 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#d18f2f]"
          >
            Start your family&apos;s Zurynn →
          </Link>
        </div>
      </section>

      <footer className="border-t border-rule py-9">
        <div className="mx-auto flex max-w-[1140px] flex-wrap items-center justify-between gap-4 px-8">
          <div>
            <div className="font-display text-lg font-bold">
              Zurynn<span className="text-waypoint">.</span>
            </div>
            <div className="mt-1.5 text-xs text-slate">Homeschool, mapped out.</div>
          </div>
          <div className="flex gap-6 text-[13px] font-semibold text-slate">
            <a href="#curriculum" className="hover:text-ink">
              Curriculum
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
