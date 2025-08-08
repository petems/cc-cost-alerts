import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { ensureConfigExists, getStateFilePath } from '../config/configManager';
import { watchFiles } from '../core/fileWatcher';
import { parseUsageLine } from '../core/logParser';
import { calculateCost } from '../pricing/pricingEngine';
import { maybeTriggerAlerts } from '../alerts/alertManager';

interface State {
  lastProcessedOffsets: Record<string, number>;
  totals: {
    daily: number;
    weekly: number;
    monthly: number;
  };
  updatedAt: number;
}

function loadState(statePath: string): State {
  try {
    const raw = fs.readFileSync(statePath, 'utf8');
    return JSON.parse(raw) as State;
  } catch {
    return {
      lastProcessedOffsets: {},
      totals: { daily: 0, weekly: 0, monthly: 0 },
      updatedAt: Date.now(),
    };
  }
}

function saveState(statePath: string, state: State): void {
  fs.mkdirSync(path.dirname(statePath), { recursive: true });
  fs.writeFileSync(statePath, JSON.stringify(state, null, 2));
}

async function processFileAppend(filePath: string, state: State, statePath: string, pricing: any): Promise<void> {
  const lastOffset = state.lastProcessedOffsets[filePath] ?? 0;
  let stat: fs.Stats;
  try {
    stat = fs.statSync(filePath);
  } catch {
    return;
  }
  const newSize = stat.size;
  if (newSize <= lastOffset) {
    return;
  }

  const stream = fs.createReadStream(filePath, { start: lastOffset, end: newSize - 1, encoding: 'utf8' });
  let buffer = '';
  for await (const chunk of stream) {
    buffer += chunk;
    let idx: number;
    while ((idx = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 1);
      const usage = parseUsageLine(line);
      if (!usage) continue;
      const cost = calculateCost(usage.model, usage.inputTokens, usage.outputTokens, pricing);
      state.totals.daily += cost;
      state.totals.weekly += cost;
      state.totals.monthly += cost;
    }
  }

  state.lastProcessedOffsets[filePath] = newSize;
  state.updatedAt = Date.now();
  saveState(statePath, state);
}

async function main(): Promise<void> {
  const config = await ensureConfigExists();
  const statePath = getStateFilePath(config);
  let state = loadState(statePath);

  // Initial scan for added files
  for (const file of config.logFiles) {
    await processFileAppend(file, state, statePath, config.pricing);
  }

  // Trigger alerts at startup based on current totals
  maybeTriggerAlerts(state.totals, config.thresholds).catch(() => {});

  watchFiles(config.logFiles, async (changedPath) => {
    state = loadState(statePath);
    await processFileAppend(changedPath, state, statePath, config.pricing);
    await maybeTriggerAlerts(state.totals, config.thresholds).catch(() => {});
  });

  // Keep process alive
  setInterval(() => {
    // Heartbeat to ensure process stays up; rotate periods could be implemented here
  }, 60_000);
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Daemon failed:', err);
  process.exit(1);
});