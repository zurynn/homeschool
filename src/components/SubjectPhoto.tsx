import Image from "next/image";

type SubjectPhotoProps = {
  src: string;
  alt: string;
  wash: string;
  tag: string;
  caption: string;
};

// The `photo-card` treatment from docs/DESIGN_SYSTEM.md §5: full-bleed photo,
// Ink→subject-color duotone wash, caption strip. Swap in an `illus-card`
// (inline SVG, "Illustrated" badge) for a subject with no photo yet — not
// built here since every subject currently in use already has one.
export function SubjectPhoto({ src, alt, wash, tag, caption }: SubjectPhotoProps) {
  return (
    <div
      className="relative flex-1 overflow-hidden rounded-lg shadow-[0_10px_24px_-14px_rgba(24,28,33,0.3)]"
      style={{ aspectRatio: "3/4" }}
    >
      <Image src={src} alt={alt} fill className="object-cover" />
      <div
        className="absolute inset-0"
        style={{ background: wash, mixBlendMode: "multiply", opacity: 0.28 }}
      />
      <div
        className="absolute inset-x-0 bottom-0 px-4 pb-3 pt-3.5 text-white"
        style={{ background: "linear-gradient(0deg, rgba(24,28,33,0.78), transparent 75%)" }}
      >
        <div className="mb-0.5 text-[10px] font-bold uppercase tracking-wide opacity-85">
          {tag}
        </div>
        <div className="font-display text-[14.5px] font-semibold leading-tight">{caption}</div>
      </div>
    </div>
  );
}

export function SubjectPhotoAccent({
  src,
  alt,
  title,
  body,
}: {
  src: string;
  alt: string;
  title: string;
  body: string;
}) {
  return (
    <div className="flex flex-1 items-center gap-3.5 rounded-lg border border-outline-variant bg-surface-container-lowest p-4">
      <div className="relative h-[50px] w-[50px] flex-shrink-0 overflow-hidden rounded-full border-2 border-white shadow-[0_2px_6px_rgba(24,28,33,0.2)]">
        <Image src={src} alt={alt} fill className="object-cover" />
      </div>
      <p className="m-0 text-[13px] leading-snug text-on-surface-variant">
        <strong className="mb-0.5 block font-display text-[13.5px] font-semibold text-on-surface">
          {title}
        </strong>
        {body}
      </p>
    </div>
  );
}
