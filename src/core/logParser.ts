export interface UsageEntry {
  model: string;
  inputTokens: number;
  outputTokens: number;
  timestamp?: number;
}

export function parseUsageLine(line: string): UsageEntry | null {
  const trimmed = line.trim();
  if (!trimmed) return null;
  try {
    const obj = JSON.parse(trimmed);
    const model: string = obj.model || obj.modelName || obj['anthropicModel'] || 'unknown';
    const inputTokens: number = Number(obj.input_tokens ?? obj.inputTokens ?? obj.prompt_tokens ?? 0);
    const outputTokens: number = Number(obj.output_tokens ?? obj.outputTokens ?? obj.completion_tokens ?? 0);
    const timestamp: number | undefined = obj.timestamp ? Number(obj.timestamp) : undefined;
    return { model, inputTokens, outputTokens, timestamp };
  } catch {
    return null;
  }
}