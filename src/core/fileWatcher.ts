import chokidar from 'chokidar';

export function watchFiles(paths: string[], onChange: (filePath: string) => void): void {
  const watcher = chokidar.watch(paths, {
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