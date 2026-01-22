import * as Sentry from "@sentry/node";
import { AsyncLocalStorage } from "async_hooks";

// Request-scoped storage for conversation ID
const conversationStorage = new AsyncLocalStorage<string>();

export function runWithConversationId<T>(
  conversationId: string,
  fn: () => T
): T {
  return conversationStorage.run(conversationId, fn);
}

export function getConversationId(): string | undefined {
  return conversationStorage.getStore();
}

Sentry.init({
  dsn: "https://633d76dfe0e68392e4880023a85f1369@o4509089275772928.ingest.de.sentry.io/4510539849334864",
  tracesSampleRate: 1.0,
  integrations: [
    Sentry.consoleLoggingIntegration({ levels: ["warn", "error"] }),
    Sentry.vercelAIIntegration({
      recordInputs: true,
      recordOutputs: true,
    }),
  ],
  beforeSendSpan(span) {
    console.log("Processing span:", span.span_id);
    // Get conversation ID from metadata first
    let chatId =
      span.data?.["vercel.ai.telemetry.metadata.gen_ai.conversation.id"];
    console.log("Initial chatId from metadata:", chatId);
    // For tool calls and other AI spans, get from async context
    if (!chatId) {
      console.log("Attempting to retrieve chatId from async context");
      chatId = getConversationId();
      console.log("Retrieved chatId from async context:", chatId);
    }

    if (chatId) {
      span.data = span.data || {};
      span.data["gen_ai.conversation.id"] = chatId;
    }

    if (span.data?.["gen_ai.operation.name"] === "ai.toolCall chat-function") {
      span.data["gen_ai.operation.name"] = "execute_tool";
    }
    if (
      span.data?.["gen_ai.operation.name"] === "ai.streamText chat-function"
    ) {
      span.data["gen_ai.operation.name"] = "invoke_agent";
    }
    return span;
  },
});

export { Sentry };
