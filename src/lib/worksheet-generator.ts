import "server-only";
import Anthropic from "@anthropic-ai/sdk";

type BaseQuestion = { id: string; prompt: string; explanation: string };

export type GeneratedQuestion =
  | (BaseQuestion & { type: "MULTIPLE_CHOICE"; choices: string[]; correctAnswer: string })
  | (BaseQuestion & { type: "SHORT_ANSWER"; correctAnswer: string })
  | (BaseQuestion & { type: "FREE_RESPONSE"; rubric: string });

export type GeneratedWorksheet = {
  explanation: string;
  questions: GeneratedQuestion[];
};

const RECORD_WORKSHEET_TOOL = {
  name: "record_worksheet",
  description: "Record a generated teaching explanation and practice questions.",
  input_schema: {
    type: "object" as const,
    properties: {
      explanation: {
        type: "string" as const,
        description:
          "A short (2-4 sentence) teaching explanation or worked example covering this expectation, written for the child's grade level, shown before the questions.",
      },
      questions: {
        type: "array" as const,
        items: {
          type: "object" as const,
          properties: {
            id: { type: "string" as const, description: "Short unique id, e.g. 'q1'." },
            type: {
              type: "string" as const,
              enum: ["MULTIPLE_CHOICE", "SHORT_ANSWER", "FREE_RESPONSE"],
            },
            prompt: { type: "string" as const, description: "The question text." },
            choices: {
              type: "array" as const,
              items: { type: "string" as const },
              description: "MULTIPLE_CHOICE only: 3-4 answer options.",
            },
            correctAnswer: {
              type: "string" as const,
              description:
                "MULTIPLE_CHOICE only: must exactly match one of the choices. SHORT_ANSWER only: the expected answer. Omit for FREE_RESPONSE.",
            },
            rubric: {
              type: "string" as const,
              description:
                "FREE_RESPONSE only: what a correct answer should include, used to grade it. Omit for other types.",
            },
            explanation: {
              type: "string" as const,
              description: "Shown to the student after answering, explaining the correct answer.",
            },
          },
          required: ["id", "type", "prompt", "explanation"],
        },
      },
    },
    required: ["explanation", "questions"],
  },
};

// Same Anthropic SDK pattern as src/lib/curriculum-parser.ts — forced
// tool_choice for structured output, no free-text parsing.
export async function generateWorksheet(
  expectationText: string,
  grade: number,
  difficulty: number,
): Promise<GeneratedWorksheet> {
  const apiKey = process.env.ZURYNN_ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ZURYNN_ANTHROPIC_API_KEY is not configured.");
  }

  const anthropic = new Anthropic({ apiKey });

  const message = await anthropic.messages.create({
    model: "claude-sonnet-5",
    max_tokens: 4096,
    tools: [RECORD_WORKSHEET_TOOL],
    tool_choice: { type: "tool", name: "record_worksheet" },
    messages: [
      {
        role: "user",
        content: `Create a short practice worksheet for a Grade ${grade} student on this curriculum expectation:

"${expectationText}"

Difficulty level ${difficulty} of 3 (1 = easiest, 3 = hardest).

Write 5-6 questions, mixing MULTIPLE_CHOICE, SHORT_ANSWER, and at least one FREE_RESPONSE question, using the record_worksheet tool. Keep language age-appropriate for Grade ${grade}.`,
      },
    ],
  });

  const toolUse = message.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === "tool_use",
  );
  if (!toolUse || toolUse.name !== "record_worksheet") {
    throw new Error("Claude did not return a structured worksheet.");
  }

  return toolUse.input as GeneratedWorksheet;
}
