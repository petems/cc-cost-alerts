import { spawnSync } from 'child_process';

export type AlertLevel = 'soft' | 'hard' | 'critical' | 'emergency';

export async function displayNotification(args: { title: string; message: string; level: AlertLevel }): Promise<void> {
  const { title, message } = args;

  if (process.platform === 'darwin') {
    // Try macOS notification via osascript
    spawnSync('osascript', ['-e', `display notification "${message}" with title "${title}"`], { stdio: 'ignore' });
    return;
  }

  // Try notify-send on Linux
  const res = spawnSync('notify-send', [title, message], { stdio: 'ignore' });
  if (res.error) {
    // Fallback to console
    // eslint-disable-next-line no-console
    console.log(`[${title}] ${message}`);
  }
}

export async function maybeTriggerAlerts(totals: { daily: number; weekly: number; monthly: number }, thresholds: { daily: number; weekly: number; monthly: number }): Promise<void> {
  const percent = (value: number, max: number) => (max > 0 ? (value / max) * 100 : 0);

  const dailyPct = percent(totals.daily, thresholds.daily);
  if (dailyPct >= 100) {
    await displayNotification({ title: 'Claude Cost Alerts', message: 'Daily budget reached (100%)', level: 'emergency' });
  } else if (dailyPct >= 95) {
    await displayNotification({ title: 'Claude Cost Alerts', message: 'Daily budget at 95%', level: 'critical' });
  } else if (dailyPct >= 90) {
    await displayNotification({ title: 'Claude Cost Alerts', message: 'Daily budget at 90%', level: 'hard' });
  } else if (dailyPct >= 80) {
    await displayNotification({ title: 'Claude Cost Alerts', message: 'Daily budget at 80%', level: 'soft' });
  }
}