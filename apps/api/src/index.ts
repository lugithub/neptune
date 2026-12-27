import { app } from './app';
import { shutdown } from '@neptune/bootstrap';

let shutdownPromise: Promise<void> | undefined;
const disposeRuntime = () => {
  shutdownPromise ??= shutdown();
  return shutdownPromise;
};

const port = Number(process.env.PORT ?? 3001);

const server = app.listen(port, () => {
  console.log(`@neptune/api listening on http://localhost:${port}`);
});

let serverStarted = false;
server.on('listening', () => {
  serverStarted = true;
});

let shuttingDown = false;
server.on('error', async error => {
  console.error('HTTP server error:', error);

  if (!serverStarted && !shuttingDown) {
    shuttingDown = true;
    process.exitCode = 1;

    try {
      await disposeRuntime();
    } catch (shutdownError) {
      console.error('Effect runtime shutdown failed:', shutdownError);
    }
  }
});

const handleShutdown = async (signal: string) => {
  if (shuttingDown) return;
  shuttingDown = true;

  console.log(`${signal} received. Shutting down...`);

  const forceExitTimer = setTimeout(() => {
    console.error('Shutdown deadline exceeded.');
    process.exit(1);
  }, 15_000);

  forceExitTimer.unref();

  let failed = false;

  try {
    // 1. Stop accepting new requests and wait for active requests.
    await new Promise<void>((resolve, reject) => {
      server.close(error => {
        if (error) reject(error);
        else resolve();
      });
    });
  } catch (error) {
    failed = true;
    console.error('HTTP server shutdown failed:', error);
  }

  try {
    // 2. Release Effect resources.
    await disposeRuntime();
  } catch (error) {
    failed = true;
    console.error('Effect runtime shutdown failed:', error);
  }

  clearTimeout(forceExitTimer);

  if (failed) {
    process.exitCode = 1;
  } else {
    console.log('Shutdown completed.');
    process.exitCode = 0;
  }
};

process.on('SIGTERM', handleShutdown);
process.on('SIGINT', handleShutdown);
