export interface ModelPricing {
  inputPerThousand: number; // USD per 1k input tokens
  outputPerThousand: number; // USD per 1k output tokens
}

export type PricingTable = Record<string, ModelPricing>;

export function calculateCost(
  model: string,
  inputTokens: number,
  outputTokens: number,
  pricing: PricingTable
): number {
  const key = model in pricing ? model : Object.keys(pricing).find((k) => model.startsWith(k)) || 'default';
  const p = pricing[key] || pricing['default'];
  if (!p) return 0;
  const inputCost = (inputTokens / 1000) * p.inputPerThousand;
  const outputCost = (outputTokens / 1000) * p.outputPerThousand;
  return inputCost + outputCost;
}