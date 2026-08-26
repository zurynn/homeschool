import Link from "next/link";
import { getSession } from "@/lib/auth";
import { SubjectPhoto, SubjectPhotoAccent } from "@/components/SubjectPhoto";

const features: [string, string][] = [
  ["One dashboard, every kid.", "See all their progress without switching apps or logins."],
  [
    "Built from real expectations.",
    "Every lesson traces back to a specific Ontario curriculum expectation.",
  ],
  ["Reports that say something.", "Where each child is strong, and where they need another pass."],
  ["Multi-child, by design.", "Separate profiles, separate pace, one place to check in."],
  ["Their own PIN, their own space.", "No digging through a parent's account to get started."],
  ["Calm by design.", "Generous spacing and clear structure — built for focus, not clutter."],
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
    <div className="bg-surface text-on-surface">
      <nav className="sticky top-0 z-50 border-b border-outline-variant bg-surface/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1140px] items-center justify-between px-8 py-[18px]">
          <div className="font-display text-xl font-bold text-primary">Zurynn</div>
          <div className="hidden items-center gap-[30px] text-sm font-semibold text-on-surface-variant md:flex">
            <a href="#how" className="hover:text-on-surface">
              How it works
            </a>
            <a href="#curriculum" className="hover:text-on-surface">
              Curriculum
            </a>
            <a href="#real-learning" className="hover:text-on-surface">
              Real learning
            </a>
          </div>
          <div className="flex items-center gap-[18px]">
            {authedHref ? (
              <Link
                href={authedHref}
                className="rounded-pill bg-primary px-[22px] py-3 text-sm font-bold text-on-primary transition-colors hover:bg-primary-container"
              >
                Go to Zurynn
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-sm font-semibold text-on-surface-variant hover:text-on-surface">
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="rounded-pill bg-primary px-[22px] py-3 text-sm font-bold text-on-primary transition-colors hover:bg-primary-container"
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
            <div className="mb-3.5 text-xs font-bold uppercase tracking-[0.09em] text-primary">
              Ontario-aligned homeschooling, built for real families
            </div>
            <h1 className="font-display text-[36px] font-bold leading-[1.2] tracking-[-0.02em] md:text-[48px]">
              A calmer way to homeschool.
            </h1>
            <p className="mx-auto mt-5 max-w-[520px] text-lg leading-[1.6] text-on-surface-variant">
              Zurynn turns Ontario curriculum expectations into today&apos;s lesson — organized,
              calm, and built for how your family actually learns.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-[22px]">
              <Link
                href="/signup"
                className="min-h-14 rounded-pill bg-primary px-[22px] py-3 text-sm font-bold text-on-primary transition-colors hover:bg-primary-container"
              >
                Start your family&apos;s Zurynn →
              </Link>
              <a
                href="#how"
                className="border-b-[1.5px] border-primary pb-0.5 text-sm font-semibold"
              >
                See how it works
              </a>
            </div>
            <div className="mt-5 text-sm text-on-surface-variant">
              No ads · Nothing about your kids for sale · Built by a homeschool educator
            </div>
          </div>

          <div className="mx-auto mt-16 max-w-[480px] overflow-hidden rounded-xl bg-surface-container-lowest p-8 shadow-card md:p-10">
            <div className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-on-surface-variant">
              Zurynn
            </div>
            <div className="mb-[22px] font-display text-[22px] font-bold">This week</div>

            <div className="mb-4 flex items-center gap-3.5">
              <div className="flex h-[38px] w-[38px] flex-shrink-0 items-center justify-center rounded-full bg-primary text-[13px] font-bold text-on-primary">
                M
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[13.5px] font-bold">Maya · Grade 3</div>
                <div className="mt-px text-[11.5px] text-on-surface-variant">
                  Fractions · Stage 6 of 10
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-pill bg-surface-container">
                  <div className="h-full rounded-pill bg-primary" style={{ width: "64%" }} />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="flex h-[38px] w-[38px] flex-shrink-0 items-center justify-center rounded-full bg-secondary text-[13px] font-bold text-on-secondary">
                T
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[13.5px] font-bold">Theo · Grade 1</div>
                <div className="mt-px text-[11.5px] text-on-surface-variant">
                  Counting · Stage 3 of 10
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-pill bg-surface-container">
                  <div className="h-full rounded-pill bg-secondary" style={{ width: "30%" }} />
                </div>
              </div>
            </div>

            <div className="mt-[18px] border-t border-outline-variant pt-4 text-xs text-on-surface-variant">
              <strong className="text-on-surface">3 lessons</strong> completed today · both kids
              on pace
            </div>
          </div>
        </div>
      </section>

      <section id="how" className="py-[88px]">
        <div className="mx-auto max-w-[940px] px-8">
          <div className="mx-auto mb-14 max-w-[520px] text-center">
            <div className="mb-3.5 text-xs font-bold uppercase tracking-[0.09em] text-primary">
              How it works
            </div>
            <h2 className="font-display text-[32px] font-semibold">
              Three steps, every school day
            </h2>
          </div>
          <div className="grid gap-9 md:grid-cols-3">
            <div>
              <div className="mb-3 font-display text-[15px] font-bold text-primary">01</div>
              <h3 className="mb-2.5 text-lg font-semibold">Tell us about your child</h3>
              <p className="text-sm leading-[1.6] text-on-surface-variant">
                Grade, pace, and what they&apos;re working on — set up once per profile, adjust
                any time.
              </p>
            </div>
            <div>
              <div className="mb-3 font-display text-[15px] font-bold text-primary">02</div>
              <h3 className="mb-2.5 text-lg font-semibold">Zurynn builds today&apos;s lesson</h3>
              <p className="text-sm leading-[1.6] text-on-surface-variant">
                Pulled straight from Ontario curriculum expectations, generated fresh — never the
                same worksheet twice.
              </p>
            </div>
            <div>
              <div className="mb-3 font-display text-[15px] font-bold text-primary">03</div>
              <h3 className="mb-2.5 text-lg font-semibold">Your child works through it</h3>
              <p className="text-sm leading-[1.6] text-on-surface-variant">
                Clear, uncluttered, one goal at a time — with a reason to keep going.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-outline-variant bg-surface-container-lowest py-[88px]">
        <div className="mx-auto max-w-[940px] px-8">
          <div className="mx-auto mb-14 max-w-[560px] text-center">
            <div className="mb-3.5 text-xs font-bold uppercase tracking-[0.09em] text-primary">
              Why families choose Zurynn
            </div>
            <h2 className="font-display text-[32px] font-semibold">
              Everything you need to trust it.
              <br />
              Everything they need to stick with it.
            </h2>
          </div>
          <div className="grid gap-x-9 gap-y-5 sm:grid-cols-2">
            {features.map(([title, body]) => (
              <div key={title} className="flex items-start gap-3">
                <div className="mt-[7px] h-[7px] w-[7px] flex-shrink-0 rounded-full bg-primary" />
                <p className="m-0 text-sm leading-[1.55] text-on-surface-variant">
                  <span className="text-[14.5px] font-bold text-on-surface">{title}</span>
                  <br />
                  {body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="curriculum" className="py-[88px] text-center">
        <div className="mx-auto max-w-[700px] px-8">
          <div className="mb-3.5 text-xs font-bold uppercase tracking-[0.09em] text-primary">
            The backbone
          </div>
          <h2 className="font-display text-[30px] font-semibold">
            Grounded in the Ontario curriculum — not guesswork
          </h2>
          <p className="mt-4 text-[15px] leading-[1.65] text-on-surface-variant">
            Every lesson Zurynn generates traces back to a specific Ontario Ministry of Education
            expectation. Where one curriculum falls short, we borrow the strongest parts of
            others — Singapore Math&apos;s number sense, Orton-Gillingham&apos;s structured
            phonics — but the destination is always the same Ministry document.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-2.5">
            {curriculumSubjects.map((subject) => (
              <span
                key={subject}
                className="rounded-pill border-[1.5px] border-outline-variant bg-surface px-4 py-2 text-[13px] font-semibold"
              >
                {subject}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section id="real-learning" className="bg-surface-container-lowest py-[88px]">
        <div className="mx-auto max-w-[1140px] px-8">
          <div className="mx-auto mb-12 max-w-[560px] text-center">
            <div className="mb-3.5 text-xs font-bold uppercase tracking-[0.09em] text-primary">
              Proof, not promises
            </div>
            <h2 className="font-display text-[30px] font-semibold">
              Real learning, already happening
            </h2>
            <p className="mt-3 text-[15px] text-on-surface-variant">
              Every photo below is a real family, not stock and not staged.
            </p>
          </div>

          <div className="mx-auto flex max-w-[920px] flex-col gap-3.5 md:flex-row">
            <SubjectPhoto
              src="/images/subjects/science-nature-harvest.jpg"
              alt="Two kids holding freshly harvested garlic in the garden"
              wash="linear-gradient(160deg,#181c21,#005e9f)"
              tag="Science & Technology"
              caption="Harvest & plant science"
            />
            <SubjectPhoto
              src="/images/subjects/math-counting-sort.jpg"
              alt="Child sorting Skittles candy into rows by colour"
              wash="linear-gradient(160deg,#181c21,#904700)"
              tag="Mathematics"
              caption="Counting & sorting"
            />
            <SubjectPhoto
              src="/images/subjects/language-reading-storycard.jpg"
              alt="Child reading a story prompt card by a window"
              wash="linear-gradient(160deg,#181c21,#a83900)"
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

      <section id="get-started" className="bg-inverse-surface py-[88px] text-center text-inverse-on-surface">
        <div className="mx-auto max-w-[1140px] px-8">
          <h2 className="font-display text-[34px] font-semibold text-inverse-on-surface">
            Start your family&apos;s Zurynn
          </h2>
          <p className="mx-auto mt-4 max-w-[480px] text-[15.5px] leading-[1.6] opacity-80">
            No ads, ever. Nothing about your kids for sale. Just their progress, mapped out for
            you.
          </p>
          <Link
            href="/signup"
            className="mt-8 inline-block min-h-14 rounded-pill bg-primary px-7 py-3.5 text-sm font-bold text-on-primary transition-colors hover:bg-primary-container"
          >
            Start your family&apos;s Zurynn →
          </Link>
        </div>
      </section>

      <footer className="border-t border-outline-variant py-9">
        <div className="mx-auto flex max-w-[1140px] flex-wrap items-center justify-between gap-4 px-8">
          <div>
            <div className="font-display text-lg font-bold text-primary">Zurynn</div>
            <div className="mt-1.5 text-xs text-on-surface-variant">A calmer way to homeschool.</div>
          </div>
          <div className="flex gap-6 text-[13px] font-semibold text-on-surface-variant">
            <a href="#curriculum" className="hover:text-on-surface">
              Curriculum
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
