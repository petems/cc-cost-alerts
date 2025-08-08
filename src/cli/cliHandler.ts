import { Command } from 'commander';
import { startService, stopService, showStatus, openOrInitConfig, triggerTestAlert } from './serviceManager';

export function handleCli(): void {
  const program = new Command();
  program
    .name('cc-cost-alerts')
    .description('Monitor Claude usage costs from local logs with alerts')
    .version('0.1.0');

  program
    .command('start')
    .description('Start the monitoring service in the background')
    .action(async () => {
      await startService();
    });

  program
    .command('stop')
    .description('Stop the monitoring service')
    .action(async () => {
      await stopService();
    });

  program
    .command('status')
    .description('Show current usage and cost status')
    .action(async () => {
      await showStatus();
    });

  program
    .command('config')
    .description('Open or initialize the configuration file')
    .action(async () => {
      await openOrInitConfig();
    });

  program
    .command('test-alert')
    .description('Trigger a test alert')
    .action(async () => {
      await triggerTestAlert();
    });

  program.parse(process.argv);
}