import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { WorksheetPdf } from "@/lib/pdf/worksheet-pdf";
import type { GeneratedQuestion } from "@/lib/worksheet-generator";

// Accessible to the owning child (interactive session) or the owning parent
// (read-only) — same combined check as src/app/worksheets/[id]/page.tsx.
// Returns a bare 404 for both "doesn't exist" and "not yours" to avoid
// leaking existence to non-owners.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session) return new NextResponse("Not found", { status: 404 });

  const worksheet = await prisma.worksheet.findUnique({
    where: { id },
    include: { child: true, curriculumExpectation: { include: { subject: true } } },
  });
  if (!worksheet) return new NextResponse("Not found", { status: 404 });

  const isOwningChild = session.childId === worksheet.childId;
  const isOwningParent = !session.childId && session.parentId === worksheet.child.parentId;
  if (!isOwningChild && !isOwningParent) return new NextResponse("Not found", { status: 404 });

  const buffer = await renderToBuffer(
    <WorksheetPdf
      childName={worksheet.child.name}
      subjectName={worksheet.curriculumExpectation.subject.name}
      expectationCode={worksheet.curriculumExpectation.code}
      explanation={worksheet.explanation}
      questions={worksheet.questions as unknown as GeneratedQuestion[]}
    />,
  );

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="worksheet-${id}.pdf"`,
    },
  });
}
