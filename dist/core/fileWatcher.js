"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.watchFiles = watchFiles;
const chokidar_1 = __importDefault(require("chokidar"));
function watchFiles(paths, onChange) {
    const watcher = chokidar_1.default.watch(paths, {
        persistent: true,
        ignoreInitial: false,
        awaitWriteFinish: {
            stabilityThreshold: 250,
            pollInterval: 100
        }
    });
    watcher.on('add', (p) => onChange(p));
    watcher.on('change', (p) => onChange(p));
}
