"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseUsageLine = parseUsageLine;
function parseUsageLine(line) {
    const trimmed = line.trim();
    if (!trimmed)
        return null;
    try {
        const obj = JSON.parse(trimmed);
        const model = obj.model || obj.modelName || obj['anthropicModel'] || 'unknown';
        const inputTokens = Number(obj.input_tokens ?? obj.inputTokens ?? obj.prompt_tokens ?? 0);
        const outputTokens = Number(obj.output_tokens ?? obj.outputTokens ?? obj.completion_tokens ?? 0);
        const timestamp = obj.timestamp ? Number(obj.timestamp) : undefined;
        return { model, inputTokens, outputTokens, timestamp };
    }
    catch {
        return null;
    }
}
