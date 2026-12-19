import { build, preview } from "vite";
import { spawn } from "node:child_process";

// Serve a dedicated build so development edits and HMR cannot reset the run.
const port = 5258;
const options = { build: { outDir: "review-output/journey-dist" }, logLevel: "warn" };
if (!process.argv.includes("--reuse-build")) await build(options);
const server = await preview({ ...options, preview: { port, strictPort: true, host: "127.0.0.1" } });
try {
  const child = spawn(
    process.execPath,
    [
      "node_modules/@playwright/test/cli.js",
      "test",
      "tests/journey.spec.ts",
      "--workers=1",
      "--output=review-output/journey-check",
      "--trace=off",
      "--reporter=list",
    ],
    { stdio: "inherit", env: { ...process.env, LIAMS_GAME_PORT: String(port) } },
  );
  process.exitCode = await new Promise((resolve, reject) => {
    child.on("exit", (code) => resolve(code ?? 1));
    child.on("error", reject);
  });
} finally {
  server.httpServer.close();
}
