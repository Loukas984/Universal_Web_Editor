import { app, BrowserWindow, shell } from "electron";

const devUrl = process.env.ELECTRON_RENDERER_URL;
let devOrigin: string | null = null;
if (devUrl) {
  try {
    devOrigin = new URL(devUrl).origin;
  } catch {
    devOrigin = null;
  }
}

export function applySecurityHardening(win: BrowserWindow) {
  // Avoid new windows; open external links in OS browser
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isAllowedExternal(url)) shell.openExternal(url);
    return { action: "deny" };
  });

  // Prevent navigation away from our app
  win.webContents.on("will-navigate", (e, url) => {
    if (!isAllowedInternal(url)) e.preventDefault();
  });
}

function isAllowedInternal(url: string) {
  // dev server / file protocol
  if (url.startsWith("file://")) return true;
  if (devOrigin && url.startsWith(devOrigin)) return true;
  return false;
}

function isAllowedExternal(url: string) {
  try {
    const u = new URL(url);
    return ["https:", "mailto:"].includes(u.protocol);
  } catch {
    return false;
  }
}

export function setAppSecurityDefaults() {
  app.commandLine.appendSwitch("disable-site-isolation-trials"); // keep predictable behavior
  app.on("web-contents-created", (_, contents) => {
    contents.on("will-attach-webview", (event) => {
      // Disallow <webview>
      event.preventDefault();
    });
  });
}
