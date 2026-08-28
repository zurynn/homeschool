import "server-only";
import Anthropic from "@anthropic-ai/sdk";

export type GeneratedWorkedExample = {
  question: string;
  solution: string;
};

const RECORD_WORKED_EXAMPLE_TOOL = {
  name: "record_worked_example",
  description: "Record one example question with a full step-by-step worked solution.",
  input_schema: {
    type: "object" as const,
    properties: {
      question: {
        type: "string" as const,
        description: "One example question covering this curriculum expectation.",
      },
      solution: {
        type: "string" as const,
        description:
          "The full step-by-step walkthrough solving the question, written for the child to follow along — not just the answer.",
      },
    },
    required: ["question", "solution"],
  },
};

// Same Anthropic SDK pattern as src/lib/worksheet-generator.ts — forced
// tool_choice for structured output. Unlike a worksheet, this is generated
// once per topic and reused (canonical, not personalized/graded), so no
// difficulty parameter.
export async function generateWorkedExample(
  expectationText: string,
  grade: number,
): Promise<GeneratedWorkedExample> {
  const apiKey = process.env.ZURYNN_ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ZURYNN_ANTHROPIC_API_KEY is not configured.");
  }

  const anthropic = new Anthropic({ apiKey });

  const message = await anthropic.messages.create({
    model: "claude-sonnet-5",
    max_tokens: 2048,
    tools: [RECORD_WORKED_EXAMPLE_TOOL],
    tool_choice: { type: "tool", name: "record_worked_example" },
    messages: [
      {
        role: "user",
        content: `Create one worked example for a Grade ${grade} student on this curriculum expectation:

"${expectationText}"

Write a single example question, then a clear step-by-step solution a Grade ${grade} student can follow along with — not just the final answer. Use the record_worked_example tool.`,
      },
    ],
  });

  const toolUse = message.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === "tool_use",
  );
  if (!toolUse || toolUse.name !== "record_worked_example") {
    throw new Error("Claude did not return a structured worked example.");
  }

  return toolUse.input as GeneratedWorkedExample;
}
