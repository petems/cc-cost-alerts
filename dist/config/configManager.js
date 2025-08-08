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
exports.getConfigPath = getConfigPath;
exports.getPidFilePath = getPidFilePath;
exports.getStateFilePath = getStateFilePath;
exports.ensureConfigExists = ensureConfigExists;
exports.loadConfig = loadConfig;
const fs = __importStar(require("fs"));
const os = __importStar(require("os"));
const path = __importStar(require("path"));
function getConfigPath() {
    const home = os.homedir();
    return path.join(home, '.cc-cost-alerts', 'config.json');
}
function getPidFilePath(config) {
    const dir = path.dirname(getConfigPath());
    return path.join(dir, 'service.pid');
}
function getStateFilePath(config) {
    const dir = path.dirname(getConfigPath());
    return path.join(dir, 'state.json');
}
const defaultConfig = {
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
async function ensureConfigExists() {
    const configPath = getConfigPath();
    const dir = path.dirname(configPath);
    fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(configPath)) {
        fs.writeFileSync(configPath, JSON.stringify(defaultConfig, null, 2));
    }
    return loadConfig();
}
async function loadConfig() {
    const configPath = getConfigPath();
    try {
        const raw = fs.readFileSync(configPath, 'utf8');
        const parsed = JSON.parse(raw);
        parsed.__filePath = configPath;
        return parsed;
    }
    catch {
        const fallback = { ...defaultConfig };
        fallback.__filePath = configPath;
        return fallback;
    }
}
