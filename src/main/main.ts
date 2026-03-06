import { app, BrowserWindow, session } from "electron";
import path from "node:path";
import { registerIpcHandlers } from "./ipc";
import { applySecurityHardening, setAppSecurityDefaults } from "./security";

const devUrl = process.env.ELECTRON_RENDERER_URL;
const isDev = !!devUrl;

function makeCsp() {
  // Strict CSP: renderer is bundled; in dev we allow localhost and inline for Vite HMR.
  if (isDev && devUrl) {
    let origin = devUrl;
    let wsOrigin = devUrl.replace(/^http/, "ws");
    try {
      const parsed = new URL(devUrl);
      origin = parsed.origin;
      wsOrigin = parsed.origin.replace(/^http/, "ws");
    } catch {
      // Keep fallbacks if ELECTRON_RENDERER_URL is not a valid URL.
    }
    return `default-src 'self' ${origin} ${wsOrigin}; img-src 'self' data: blob: https:; style-src 'self' 'unsafe-inline' ${origin}; script-src 'self' 'unsafe-inline' ${origin}; connect-src 'self' ${origin} ${wsOrigin};`;
  }
  return "default-src 'self'; img-src 'self' data: blob: https:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self';";
}

async function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    backgroundColor: "#0b0f17",
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "../preload/index.cjs"),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webSecurity: true,
      devTools: isDev,
    },
  });

  // Enforce CSP for all renderer responses
  session.defaultSession.webRequest.onHeadersReceived((details, cb) => {
    cb({
      responseHeaders: {
        ...details.responseHeaders,
        "Content-Security-Policy": [makeCsp()],
        "Cross-Origin-Opener-Policy": ["same-origin"],
        "Cross-Origin-Embedder-Policy": ["unsafe-none"],
      },
    });
  });

  registerIpcHandlers(win);
  applySecurityHardening(win);

  win.once("ready-to-show", () => win.show());

  if (isDev && devUrl) {
    await win.loadURL(devUrl);
  } else {
    const indexPath = path.join(app.getAppPath(), "dist-renderer", "index.html");
    await win.loadFile(indexPath);
  }
}

setAppSecurityDefaults();

app.whenReady().then(async () => {
  await createWindow();

  app.on("activate", async () => {
    if (BrowserWindow.getAllWindows().length === 0) await createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
