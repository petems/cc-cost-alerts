import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

export interface Thresholds {
  daily: number;
  weekly: number;
  monthly: number;
}

export interface ConfigShape {
  logFiles: string[];
  thresholds: Thresholds;
  pricing: Record<string, { inputPerThousand: number; outputPerThousand: number }>;
  __filePath?: string; // injected at runtime for UX
}

export function getConfigPath(): string {
  const home = os.homedir();
  return path.join(home, '.cc-cost-alerts', 'config.json');
}

export function getPidFilePath(config: ConfigShape): string {
  const dir = path.dirname(getConfigPath());
  return path.join(dir, 'service.pid');
}

export function getStateFilePath(config: ConfigShape): string {
  const dir = path.dirname(getConfigPath());
  return path.join(dir, 'state.json');
}

const defaultConfig: ConfigShape = {
  logFiles: [
    // Update this path to point at your local Claude usage log
    path.join(os.homedir(), '.cache', 'claude', 'usage.jsonl')
  ],
  thresholds: {
    daily: 2.5,
    weekly: 10,
    monthly: 30
  },
  pricing: {
    'claude-3.5-sonnet': { inputPerThousand: 3.0, outputPerThousand: 15.0 },
    'claude-3-opus': { inputPerThousand: 15.0, outputPerThousand: 75.0 },
    'claude-3-haiku': { inputPerThousand: 0.25, outputPerThousand: 1.25 },
    'default': { inputPerThousand: 1.0, outputPerThousand: 2.0 }
  }
};

export async function ensureConfigExists(): Promise<ConfigShape> {
  const configPath = getConfigPath();
  const dir = path.dirname(configPath);
  fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(configPath)) {
    fs.writeFileSync(configPath, JSON.stringify(defaultConfig, null, 2));
  }
  return loadConfig();
}

export async function loadConfig(): Promise<ConfigShape> {
  const configPath = getConfigPath();
  try {
    const raw = fs.readFileSync(configPath, 'utf8');
    const parsed = JSON.parse(raw) as ConfigShape;
    parsed.__filePath = configPath;
    return parsed;
  } catch {
    const fallback = { ...defaultConfig };
    (fallback as any).__filePath = configPath;
    return fallback;
  }
}