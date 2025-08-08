import { spawn } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { loadConfig, ensureConfigExists, getPidFilePath, getStateFilePath } from '../config/configManager';
import { displayNotification } from '../alerts/alertManager';

function isProcessRunning(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

export async function startService(): Promise<void> {
  const config = await ensureConfigExists();
  const pidFile = getPidFilePath(config);

  if (fs.existsSync(pidFile)) {
    const existingPid = Number(fs.readFileSync(pidFile, 'utf8'));
    if (existingPid && isProcessRunning(existingPid)) {
      console.log(`Service already running with PID ${existingPid}`);
      return;
    }
  }

  const daemonPath = path.join(__dirname, '../daemon/index.js');
  const child = spawn(process.execPath, [daemonPath], {
    detached: true,
    stdio: 'ignore'
  });
  child.unref();

  fs.writeFileSync(pidFile, String(child.pid));
  console.log(`Service started with PID ${child.pid}`);
}

export async function stopService(): Promise<void> {
  const config = await loadConfig();
  const pidFile = getPidFilePath(config);
  if (!fs.existsSync(pidFile)) {
    console.log('Service is not running.');
    return;
  }
  const pid = Number(fs.readFileSync(pidFile, 'utf8'));
  if (!pid) {
    console.log('Invalid PID file.');
    return;
  }
  try {
    process.kill(pid);
    fs.unlinkSync(pidFile);
    console.log(`Stopped service with PID ${pid}`);
  } catch (err) {
    console.error('Failed to stop service:', err);
  }
}

export async function showStatus(): Promise<void> {
  const config = await ensureConfigExists();
  const stateFile = getStateFilePath(config);
  if (!fs.existsSync(stateFile)) {
    console.log('No state yet. Service may not have processed any logs.');
    return;
  }
  const stateRaw = fs.readFileSync(stateFile, 'utf8');
  try {
    const state = JSON.parse(stateRaw);
    console.log('Current totals (USD):');
    console.log(`  Daily:   $${(state.totals?.daily ?? 0).toFixed(4)}`);
    console.log(`  Weekly:  $${(state.totals?.weekly ?? 0).toFixed(4)}`);
    console.log(`  Monthly: $${(state.totals?.monthly ?? 0).toFixed(4)}`);
    if (state.updatedAt) {
      const when = new Date(state.updatedAt).toLocaleString();
      console.log(`Last update: ${when}`);
    }
  } catch (e) {
    console.error('Invalid state file.');
  }
}

export async function openOrInitConfig(): Promise<void> {
  const config = await ensureConfigExists();
  console.log('Config file at:', config.__filePath);
  console.log('Edit this file to change thresholds, pricing, and log locations.');
}

export async function triggerTestAlert(): Promise<void> {
  await displayNotification({
    title: 'Claude Cost Alerts',
    message: 'This is a test alert from cc-cost-alerts',
    level: 'soft'
  });
  console.log('Test alert triggered.');
}