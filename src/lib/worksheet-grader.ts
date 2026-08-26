import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { GeneratedQuestion } from "@/lib/worksheet-generator";

function normalize(s: string) {
  return s
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .replace(/\s+/g, " ");
}

// Pure comparison, no API call. MULTIPLE_CHOICE/SHORT_ANSWER only —
// FREE_RESPONSE always goes through gradeFreeResponses instead.
export function gradeObjective(question: GeneratedQuestion, answer: string): boolean {
  if (question.type === "MULTIPLE_CHOICE" || question.type === "SHORT_ANSWER") {
    return normalize(answer) === normalize(question.correctAnswer);
  }
  throw new Error(`gradeObjective called on a ${question.type} question`);
}

export type FreeResponseGrade = { id: string; correct: boolean; feedback: string };

const RECORD_GRADES_TOOL = {
  name: "record_grades",
  description: "Record whether each free-response answer meets its rubric.",
  input_schema: {
    type: "object" as const,
    properties: {
      grades: {
        type: "array" as const,
        items: {
          type: "object" as const,
          properties: {
            id: { type: "string" as const, description: "The question id this grade is for." },
            correct: {
              type: "boolean" as const,
              description: "Whether the answer satisfies the rubric.",
            },
            feedback: {
              type: "string" as const,
              description: "One short, encouraging sentence of feedback for the student.",
            },
          },
          required: ["id", "correct", "feedback"],
        },
      },
    },
    required: ["grades"],
  },
};

// One batched call for every FREE_RESPONSE question in a submission, not one
// call per question — keeps cost/latency bounded per worksheet. Matched back
// by `id`, not array order.
export async function gradeFreeResponses(
  items: { id: string; prompt: string; rubric: string; answer: string }[],
): Promise<FreeResponseGrade[]> {
  if (items.length === 0) return [];

  const apiKey = process.env.ZURYNN_ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ZURYNN_ANTHROPIC_API_KEY is not configured.");
  }

  const anthropic = new Anthropic({ apiKey });

  const message = await anthropic.messages.create({
    model: "claude-sonnet-5",
    max_tokens: 2048,
    tools: [RECORD_GRADES_TOOL],
    tool_choice: { type: "tool", name: "record_grades" },
    messages: [
      {
        role: "user",
        content: `Grade each student answer against its rubric using the record_grades tool. Be encouraging but honest — a partially-correct answer that misses the rubric's main point is not correct.

${items
  .map(
    (item, i) =>
      `${i + 1}. [id: ${item.id}]\nQuestion: ${item.prompt}\nRubric: ${item.rubric}\nStudent answer: ${item.answer || "(no answer given)"}`,
  )
  .join("\n\n")}`,
      },
    ],
  });

  const toolUse = message.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === "tool_use",
  );
  if (!toolUse || toolUse.name !== "record_grades") {
    throw new Error("Claude did not return structured grades.");
  }

  const { grades } = toolUse.input as { grades: FreeResponseGrade[] };
  return grades;
}
