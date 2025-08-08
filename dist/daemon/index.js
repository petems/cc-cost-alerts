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
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const configManager_1 = require("../config/configManager");
const fileWatcher_1 = require("../core/fileWatcher");
const logParser_1 = require("../core/logParser");
const pricingEngine_1 = require("../pricing/pricingEngine");
const alertManager_1 = require("../alerts/alertManager");
function loadState(statePath) {
    try {
        const raw = fs.readFileSync(statePath, 'utf8');
        return JSON.parse(raw);
    }
    catch {
        return {
            lastProcessedOffsets: {},
            totals: { daily: 0, weekly: 0, monthly: 0 },
            updatedAt: Date.now(),
        };
    }
}
function saveState(statePath, state) {
    fs.mkdirSync(path.dirname(statePath), { recursive: true });
    fs.writeFileSync(statePath, JSON.stringify(state, null, 2));
}
async function processFileAppend(filePath, state, statePath, pricing) {
    const lastOffset = state.lastProcessedOffsets[filePath] ?? 0;
    let stat;
    try {
        stat = fs.statSync(filePath);
    }
    catch {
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
        let idx;
        while ((idx = buffer.indexOf('\n')) >= 0) {
            const line = buffer.slice(0, idx);
            buffer = buffer.slice(idx + 1);
            const usage = (0, logParser_1.parseUsageLine)(line);
            if (!usage)
                continue;
            const cost = (0, pricingEngine_1.calculateCost)(usage.model, usage.inputTokens, usage.outputTokens, pricing);
            state.totals.daily += cost;
            state.totals.weekly += cost;
            state.totals.monthly += cost;
        }
    }
    state.lastProcessedOffsets[filePath] = newSize;
    state.updatedAt = Date.now();
    saveState(statePath, state);
}
async function main() {
    const config = await (0, configManager_1.ensureConfigExists)();
    const statePath = (0, configManager_1.getStateFilePath)(config);
    let state = loadState(statePath);
    // Initial scan for added files
    for (const file of config.logFiles) {
        await processFileAppend(file, state, statePath, config.pricing);
    }
    // Trigger alerts at startup based on current totals
    (0, alertManager_1.maybeTriggerAlerts)(state.totals, config.thresholds).catch(() => { });
    (0, fileWatcher_1.watchFiles)(config.logFiles, async (changedPath) => {
        state = loadState(statePath);
        await processFileAppend(changedPath, state, statePath, config.pricing);
        await (0, alertManager_1.maybeTriggerAlerts)(state.totals, config.thresholds).catch(() => { });
    });
    // Keep process alive
    setInterval(() => {
        // Heartbeat to ensure process stays up; rotate periods could be implemented here
    }, 60000);
}
main().catch((err) => {
    // eslint-disable-next-line no-console
    console.error('Daemon failed:', err);
    process.exit(1);
});
