import "server-only";
import Anthropic from "@anthropic-ai/sdk";

export type ExistingSubject = { name: string; slug: string };

export type ParsedExpectation = {
  subjectSlug: string | null;
  subjectName: string;
  grade: number;
  strand: string;
  code: string;
  description: string;
};

// subjectSlug/subjectName instead of a single free-text `subject` field:
// subjectSlug lets Claude point at an *existing* subject's exact slug (from
// the list we feed it below) so the same subject in a new upload matches the
// row we already have instead of creating a near-duplicate by name (e.g.
// "Science and Technology" vs. the seeded "Science & Technology"). If null,
// the caller creates a new subject from subjectName — same fallback as
// before, just now scoped to genuinely new subjects instead of every upload.
const RECORD_EXPECTATIONS_TOOL = (existingSubjects: ExistingSubject[]) => ({
  name: "record_expectations",
  description: "Record the curriculum expectations extracted from the document.",
  input_schema: {
    type: "object" as const,
    properties: {
      expectations: {
        type: "array" as const,
        items: {
          type: "object" as const,
          properties: {
            subjectSlug: {
              type: ["string", "null"] as const,
              description:
                existingSubjects.length > 0
                  ? `If this expectation's subject matches one of these existing subjects, use its exact slug: ${existingSubjects
                      .map((s) => `${s.slug} (${s.name})`)
                      .join(", ")}. Otherwise null.`
                  : "No existing subjects yet — always null.",
            },
            subjectName: {
              type: "string" as const,
              description:
                "The subject's human-readable name, e.g. Mathematics, Language, Science & Technology. If subjectSlug is set, use that subject's existing name exactly.",
            },
            grade: { type: "integer" as const },
            strand: {
              type: "string" as const,
              description: "The strand/category this expectation belongs to, e.g. Number Sense",
            },
            code: {
              type: "string" as const,
              description:
                "The expectation's identifier/code as it appears in the document. If the document has none, generate a short unique one within its strand (e.g. '1.1').",
            },
            description: { type: "string" as const, description: "The full expectation text." },
          },
          required: ["subjectSlug", "subjectName", "grade", "strand", "code", "description"],
        },
      },
    },
    required: ["expectations"],
  },
});

// PDF only for now — Claude's document content block ingests PDFs natively;
// .docx would need a separate conversion step not built yet (see CLAUDE.md).
export async function parseCurriculumPdf(
  pdfBase64: string,
  existingSubjects: ExistingSubject[],
): Promise<ParsedExpectation[]> {
  const apiKey = process.env.ZURYNN_ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ZURYNN_ANTHROPIC_API_KEY is not configured.");
  }

  const anthropic = new Anthropic({ apiKey });

  const message = await anthropic.messages.create({
    model: "claude-sonnet-5",
    max_tokens: 8192,
    tools: [RECORD_EXPECTATIONS_TOOL(existingSubjects)],
    tool_choice: { type: "tool", name: "record_expectations" },
    messages: [
      {
        role: "user",
        content: [
          {
            type: "document",
            source: { type: "base64", media_type: "application/pdf", data: pdfBase64 },
          },
          {
            type: "text",
            text: "Extract every curriculum expectation from this document using the record_expectations tool. Include every expectation you find — don't summarize or skip any.",
          },
        ],
      },
    ],
  });

  const toolUse = message.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === "tool_use",
  );
  if (!toolUse || toolUse.name !== "record_expectations") {
    throw new Error("Claude did not return structured expectations for this document.");
  }

  const { expectations } = toolUse.input as { expectations: ParsedExpectation[] };
  return expectations;
}
