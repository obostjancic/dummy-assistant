import { UIMessage } from '@ai-sdk/react';

interface MessageListProps {
  messages: UIMessage[];
  isLoading: boolean;
}

// Helper to extract text content from message parts
function getTextContent(message: UIMessage): string {
  return message.parts
    .filter((part): part is { type: 'text'; text: string } => part.type === 'text')
    .map((part) => part.text)
    .join('');
}

// Helper to stringify any value safely
function stringify(value: unknown): string {
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

// Helper to get tool parts from message (tool parts start with 'tool-')
function getToolParts(message: UIMessage) {
  return message.parts.filter((part) => part.type.startsWith('tool-'));
}

interface ToolPart {
  type: string;
  toolName?: string;
  input?: unknown;
  output?: unknown;
  state?: string;
}

export function MessageList({ messages, isLoading }: MessageListProps) {
  return (
    <div className="message-list">
      {messages.map((message) => {
        const textContent = getTextContent(message);
        const toolParts = getToolParts(message);

        return (
          <div key={message.id} className={`message ${message.role}`}>
            <div className="message-role">{message.role === 'user' ? 'You' : 'Assistant'}</div>
            <div className="message-content">
              {textContent}
              {toolParts.length > 0 && (
                <div className="tool-invocations">
                  {toolParts.map((part, index) => {
                    const toolPart = part as ToolPart;
                    return (
                      <div key={index} className="tool-invocation">
                        <div className="tool-name">Tool: {toolPart.toolName ?? 'unknown'}</div>
                        {toolPart.input !== undefined && (
                          <div className="tool-args">
                            <strong>Input:</strong> {stringify(toolPart.input)}
                          </div>
                        )}
                        {toolPart.state === 'result' && toolPart.output !== undefined && (
                          <div className="tool-result">
                            <strong>Result:</strong> {stringify(toolPart.output)}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        );
      })}
      {isLoading && (
        <div className="message assistant">
          <div className="message-role">Assistant</div>
          <div className="message-content loading">Thinking...</div>
        </div>
      )}
    </div>
  );
}
