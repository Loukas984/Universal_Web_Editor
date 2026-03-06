import { ipcMain, dialog, BrowserWindow } from "electron";
import fs from "node:fs";
import path from "node:path";
import type { DialogPick, ExportTarget } from "../shared/ipcTypes";
import { createProject, deleteProject, listProjects, loadProject, renameProject, saveProject, snapshotProject } from "./projectStore";
import { exportProjectToTarget } from "./exporter";

export function registerIpcHandlers(win: BrowserWindow) {
  ipcMain.handle("projects:list", async () => listProjects().map(p => ({ id: p.id, name: p.name, updatedAt: p.updatedAt })));
  ipcMain.handle("projects:create", async (_e, name: string, templateId?: string) => createProject(name, templateId));
  ipcMain.handle("projects:load", async (_e, id: string) => loadProject(id));
  ipcMain.handle("projects:save", async (_e, id: string, spec: any) => saveProject(id, spec));
  ipcMain.handle("projects:rename", async (_e, id: string, name: string) => renameProject(id, name));
  ipcMain.handle("projects:delete", async (_e, id: string) => deleteProject(id));
  ipcMain.handle("projects:snapshot", async (_e, id: string, label?: string) => snapshotProject(id, label));

  ipcMain.handle("dialog:pick", async (_e, pick: DialogPick) => {
    if (pick.kind === "folder") {
      const r = await dialog.showOpenDialog(win, { title: pick.title, properties: ["openDirectory", "createDirectory"] });
      return r.canceled ? null : (r.filePaths[0] ?? null);
    }
    const r = await dialog.showSaveDialog(win, { title: pick.title, defaultPath: pick.defaultPath, filters: pick.filters });
    return r.canceled ? null : (r.filePath ?? null);
  });

  ipcMain.handle("dialog:openFile", async (_e, pick: { title: string; filters?: { name: string; extensions: string[] }[] }) => {
    const r = await dialog.showOpenDialog(win, { title: pick.title, properties: ["openFile"], filters: pick.filters });
    return r.canceled ? null : (r.filePaths[0] ?? null);
  });

  ipcMain.handle("file:readDataUrl", async (_e, filePath: string) => {
    if (!filePath) throw new Error("Chemin invalide");
    const st = fs.statSync(filePath);
    const max = 12 * 1024 * 1024;
    if (st.size > max) throw new Error("Fichier trop volumineux (12 Mo max)");
    const buf = fs.readFileSync(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const mime =
      ext === ".png"
        ? "image/png"
        : ext === ".jpg" || ext === ".jpeg"
          ? "image/jpeg"
          : ext === ".webp"
            ? "image/webp"
            : ext === ".gif"
              ? "image/gif"
              : ext === ".svg"
                ? "image/svg+xml"
                : "application/octet-stream";
    return `data:${mime};base64,${buf.toString("base64")}`;
  });

  ipcMain.handle("export:project", async (_e, id: string, target: ExportTarget) => {
    const { spec } = loadProject(id);
    return exportProjectToTarget(spec, target);
  });
}
