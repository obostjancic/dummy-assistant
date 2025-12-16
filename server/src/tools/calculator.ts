import { tool } from 'ai';
import { z } from 'zod';

export const calculatorTool = tool({
  description: 'Perform basic math calculations. Supports +, -, *, /, and parentheses.',
  inputSchema: z.object({
    expression: z.string().describe('The math expression to evaluate, e.g., "2 + 2" or "(10 * 5) / 2"'),
  }),
  execute: async ({ expression }: { expression: string }) => {
    // Safe evaluation: only allow numbers, operators, parentheses, and whitespace
    const sanitized = expression.replace(/\s/g, '');
    if (!/^[\d+\-*/().]+$/.test(sanitized)) {
      return { error: 'Invalid expression. Only numbers and basic operators (+, -, *, /, parentheses) are allowed.' };
    }

    try {
      // Using Function constructor for safe math evaluation
      const result = new Function(`return ${sanitized}`)();
      if (typeof result !== 'number' || !isFinite(result)) {
        return { error: 'Invalid result' };
      }
      return { expression, result };
    } catch {
      return { error: 'Failed to evaluate expression' };
    }
  },
});
