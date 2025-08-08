"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.displayNotification = displayNotification;
exports.maybeTriggerAlerts = maybeTriggerAlerts;
const child_process_1 = require("child_process");
async function displayNotification(args) {
    const { title, message } = args;
    if (process.platform === 'darwin') {
        // Try macOS notification via osascript
        (0, child_process_1.spawnSync)('osascript', ['-e', `display notification "${message}" with title "${title}"`], { stdio: 'ignore' });
        return;
    }
    // Try notify-send on Linux
    const res = (0, child_process_1.spawnSync)('notify-send', [title, message], { stdio: 'ignore' });
    if (res.error) {
        // Fallback to console
        // eslint-disable-next-line no-console
        console.log(`[${title}] ${message}`);
    }
}
async function maybeTriggerAlerts(totals, thresholds) {
    const percent = (value, max) => (max > 0 ? (value / max) * 100 : 0);
    const dailyPct = percent(totals.daily, thresholds.daily);
    if (dailyPct >= 100) {
        await displayNotification({ title: 'Claude Cost Alerts', message: 'Daily budget reached (100%)', level: 'emergency' });
    }
    else if (dailyPct >= 95) {
        await displayNotification({ title: 'Claude Cost Alerts', message: 'Daily budget at 95%', level: 'critical' });
    }
    else if (dailyPct >= 90) {
        await displayNotification({ title: 'Claude Cost Alerts', message: 'Daily budget at 90%', level: 'hard' });
    }
    else if (dailyPct >= 80) {
        await displayNotification({ title: 'Claude Cost Alerts', message: 'Daily budget at 80%', level: 'soft' });
    }
}
