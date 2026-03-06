import { createServer } from "vite";
import path from "node:path";
import fs from "node:fs";
import { spawn } from "node:child_process";

const root = process.cwd();
const isWin = process.platform === "win32";

function tsupCli() {
  return path.resolve(root, "node_modules", "tsup", "dist", "cli-default.js");
}

function electronBin() {
  if (process.platform === "win32") {
    return path.resolve(root, "node_modules", "electron", "dist", "electron.exe");
  }
  if (process.platform === "darwin") {
    return path.resolve(root, "node_modules", "electron", "dist", "Electron.app", "Contents", "MacOS", "Electron");
  }
  return path.resolve(root, "node_modules", "electron", "dist", "electron");
}

const children = new Set();
let viteServer = null;
let shuttingDown = false;

function run(cmd, args, options = {}) {
  const child = spawn(cmd, args, {
    stdio: "inherit",
    ...options,
  });
  children.add(child);
  child.on("exit", (code) => {
    children.delete(child);
    if (!shuttingDown && code && code !== 0) {
      shutdown(code);
    }
  });
  return child;
}

async function waitForFiles(files, timeoutMs = 30000) {
  const start = Date.now();
  while (true) {
    const allReady = files.every((file) => fs.existsSync(file));
    if (allReady) return;
    if (Date.now() - start > timeoutMs) {
      throw new Error(`Timeout waiting for files: ${files.join(", ")}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
}

async function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of Array.from(children)) {
    try {
      child.kill();
    } catch {
      // Ignore shutdown errors.
    }
  }
  if (viteServer) {
    try {
      await viteServer.close();
    } catch {
      // Ignore shutdown errors.
    }
  }
  process.exit(code);
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));

async function main() {
  run(process.execPath, [
    tsupCli(),
    "src/main/main.ts",
    "--format",
    "cjs",
    "--out-dir",
    "dist/main",
    "--sourcemap",
    "--target",
    "node18",
    "--platform",
    "node",
    "--external",
    "electron",
    "--watch",
    "--silent",
  ]);

  run(process.execPath, [
    tsupCli(),
    "src/preload/index.ts",
    "--format",
    "cjs",
    "--out-dir",
    "dist/preload",
    "--sourcemap",
    "--target",
    "node18",
    "--platform",
    "node",
    "--external",
    "electron",
    "--watch",
    "--silent",
  ]);

  viteServer = await createServer({
    configFile: path.resolve(root, "vite.config.ts"),
    logLevel: "warn",
    server: {
      host: "127.0.0.1",
      port: 5173,
      strictPort: false,
      open: false,
    },
  });

  await viteServer.listen();
  const address = viteServer.httpServer?.address();
  const port =
    typeof address === "object" && address ? address.port : viteServer.config.server.port || 5173;
  const devUrl = `http://127.0.0.1:${port}`;

  const distMain = path.resolve(root, "dist/main/main.cjs");
  const distPreload = path.resolve(root, "dist/preload/index.cjs");
  await waitForFiles([distMain, distPreload]);

  run(electronBin(), ["."], {
    env: {
      ...process.env,
      ELECTRON_RENDERER_URL: devUrl,
    },
  });

  viteServer.printUrls();
}

main().catch((error) => {
  console.error(error);
  shutdown(1);
});
