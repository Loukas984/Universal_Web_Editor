import { contextBridge, ipcRenderer } from "electron";
import type { IpcApi, DialogPick, ExportTarget, OpenFilePick } from "../shared/ipcTypes";

const api: IpcApi = {
  projects_list: () => ipcRenderer.invoke("projects:list"),
  projects_create: (name: string, templateId?: string) => ipcRenderer.invoke("projects:create", name, templateId),
  projects_load: (id: string) => ipcRenderer.invoke("projects:load", id),
  projects_save: (id: string, spec: any) => ipcRenderer.invoke("projects:save", id, spec),
  projects_rename: (id: string, name: string) => ipcRenderer.invoke("projects:rename", id, name),
  projects_delete: (id: string) => ipcRenderer.invoke("projects:delete", id),
  projects_snapshot: (id: string, label?: string) => ipcRenderer.invoke("projects:snapshot", id, label),

  dialog_pick: (pick: DialogPick) => ipcRenderer.invoke("dialog:pick", pick),
  dialog_openFile: (pick: OpenFilePick) => ipcRenderer.invoke("dialog:openFile", pick),
  file_readDataUrl: (filePath: string) => ipcRenderer.invoke("file:readDataUrl", filePath),
  export_project: (id: string, target: ExportTarget) => ipcRenderer.invoke("export:project", id, target),
};

contextBridge.exposeInMainWorld("uwe", api);

declare global {
  interface Window {
    uwe: IpcApi;
  }
}
