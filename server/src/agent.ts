import { anthropic } from "@ai-sdk/anthropic";
import { streamText, ModelMessage, stepCountIs } from "ai";
import { calculatorTool } from "./tools/calculator.js";
import { weatherTool } from "./tools/weather.js";

const model = anthropic("claude-sonnet-4-20250514");

export const tools = {
  calculator: calculatorTool,
  weather: weatherTool,
};

export async function chat(messages: ModelMessage[], chatId: string) {
  const result = streamText({
    model,
    system: `You are a helpful assistant. You have access to the following tools:
- calculator: Use this to perform math calculations
- weather: Use this to get current weather for a city

When the user asks about calculations or weather, use the appropriate tool.
Be concise and helpful in your responses.`,
    messages,
    tools,
    stopWhen: stepCountIs(5),
    experimental_telemetry: {
      isEnabled: true,
      recordInputs: true,
      recordOutputs: true,
      functionId: "chat-function",
      metadata: {
        "gen_ai.conversation.id": chatId,
      },
    },
  });

  return result;
}
