import "server-only";
import Anthropic from "@anthropic-ai/sdk";

export type ParsedExpectation = {
  subject: string;
  grade: number;
  strand: string;
  code: string;
  description: string;
};

const RECORD_EXPECTATIONS_TOOL = {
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
            subject: {
              type: "string" as const,
              description: "Subject area name, e.g. Mathematics, Language, Science & Technology",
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
          required: ["subject", "grade", "strand", "code", "description"],
        },
      },
    },
    required: ["expectations"],
  },
};

// PDF only for now — Claude's document content block ingests PDFs natively;
// .docx would need a separate conversion step not built yet (see CLAUDE.md).
export async function parseCurriculumPdf(pdfBase64: string): Promise<ParsedExpectation[]> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY is not configured.");
  }

  const anthropic = new Anthropic({ apiKey });

  const message = await anthropic.messages.create({
    model: "claude-sonnet-5",
    max_tokens: 8192,
    tools: [RECORD_EXPECTATIONS_TOOL],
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
