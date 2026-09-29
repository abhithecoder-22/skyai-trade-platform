import "dotenv/config";
import { createApp } from "./app";

const PORT = Number(process.env.PORT) || 4000;
// tsx watch kills the old process and immediately spawns a new one on every
// file save. On Windows the old process's socket doesn't always release the
// port instantly, so the new one can hit a transient EADDRINUSE right after
// a save — retrying briefly here avoids that crashing the whole dev server.
const RETRY_DELAY_MS = 400;
const MAX_RETRIES = 5;

const app = createApp();

function start(attempt = 0): void {
  const server = app.listen(PORT, () => {
    console.log(`🚀 SKYAI API running on http://localhost:${PORT}`);
    console.log(`   Health: http://localhost:${PORT}/health`);
    console.log(`   API v1: http://localhost:${PORT}/api/v1`);
  });

  server.on("error", (err: NodeJS.ErrnoException) => {
    if (err.code === "EADDRINUSE" && attempt < MAX_RETRIES) {
      console.warn(
        `[api] Port ${PORT} still in use (likely the previous dev-server instance shutting down) — retrying in ${RETRY_DELAY_MS}ms...`
      );
      setTimeout(() => start(attempt + 1), RETRY_DELAY_MS);
      return;
    }
    throw err;
  });
}

start();
