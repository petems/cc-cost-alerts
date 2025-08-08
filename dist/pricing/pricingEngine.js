"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateCost = calculateCost;
function calculateCost(model, inputTokens, outputTokens, pricing) {
    const key = model in pricing ? model : Object.keys(pricing).find((k) => model.startsWith(k)) || 'default';
    const p = pricing[key] || pricing['default'];
    if (!p)
        return 0;
    const inputCost = (inputTokens / 1000) * p.inputPerThousand;
    const outputCost = (outputTokens / 1000) * p.outputPerThousand;
    return inputCost + outputCost;
}
