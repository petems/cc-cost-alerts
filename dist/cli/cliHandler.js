"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleCli = handleCli;
const commander_1 = require("commander");
const serviceManager_1 = require("./serviceManager");
function handleCli() {
    const program = new commander_1.Command();
    program
        .name('cc-cost-alerts')
        .description('Monitor Claude usage costs from local logs with alerts')
        .version('0.1.0');
    program
        .command('start')
        .description('Start the monitoring service in the background')
        .action(async () => {
        await (0, serviceManager_1.startService)();
    });
    program
        .command('stop')
        .description('Stop the monitoring service')
        .action(async () => {
        await (0, serviceManager_1.stopService)();
    });
    program
        .command('status')
        .description('Show current usage and cost status')
        .action(async () => {
        await (0, serviceManager_1.showStatus)();
    });
    program
        .command('config')
        .description('Open or initialize the configuration file')
        .action(async () => {
        await (0, serviceManager_1.openOrInitConfig)();
    });
    program
        .command('test-alert')
        .description('Trigger a test alert')
        .action(async () => {
        await (0, serviceManager_1.triggerTestAlert)();
    });
    program.parse(process.argv);
}
