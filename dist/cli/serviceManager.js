"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.startService = startService;
exports.stopService = stopService;
exports.showStatus = showStatus;
exports.openOrInitConfig = openOrInitConfig;
exports.triggerTestAlert = triggerTestAlert;
const child_process_1 = require("child_process");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const configManager_1 = require("../config/configManager");
const alertManager_1 = require("../alerts/alertManager");
function isProcessRunning(pid) {
    try {
        process.kill(pid, 0);
        return true;
    }
    catch {
        return false;
    }
}
async function startService() {
    const config = await (0, configManager_1.ensureConfigExists)();
    const pidFile = (0, configManager_1.getPidFilePath)(config);
    if (fs.existsSync(pidFile)) {
        const existingPid = Number(fs.readFileSync(pidFile, 'utf8'));
        if (existingPid && isProcessRunning(existingPid)) {
            console.log(`Service already running with PID ${existingPid}`);
            return;
        }
    }
    const daemonPath = path.join(__dirname, '../daemon/index.js');
    const child = (0, child_process_1.spawn)(process.execPath, [daemonPath], {
        detached: true,
        stdio: 'ignore'
    });
    child.unref();
    fs.writeFileSync(pidFile, String(child.pid));
    console.log(`Service started with PID ${child.pid}`);
}
async function stopService() {
    const config = await (0, configManager_1.loadConfig)();
    const pidFile = (0, configManager_1.getPidFilePath)(config);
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
    }
    catch (err) {
        console.error('Failed to stop service:', err);
    }
}
async function showStatus() {
    const config = await (0, configManager_1.ensureConfigExists)();
    const stateFile = (0, configManager_1.getStateFilePath)(config);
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
    }
    catch (e) {
        console.error('Invalid state file.');
    }
}
async function openOrInitConfig() {
    const config = await (0, configManager_1.ensureConfigExists)();
    console.log('Config file at:', config.__filePath);
    console.log('Edit this file to change thresholds, pricing, and log locations.');
}
async function triggerTestAlert() {
    await (0, alertManager_1.displayNotification)({
        title: 'Claude Cost Alerts',
        message: 'This is a test alert from cc-cost-alerts',
        level: 'soft'
    });
    console.log('Test alert triggered.');
}
