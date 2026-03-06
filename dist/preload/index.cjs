"use strict";

// src/preload/index.ts
var import_electron = require("electron");
var api = {
  projects_list: () => import_electron.ipcRenderer.invoke("projects:list"),
  projects_create: (name, templateId) => import_electron.ipcRenderer.invoke("projects:create", name, templateId),
  projects_load: (id) => import_electron.ipcRenderer.invoke("projects:load", id),
  projects_save: (id, spec) => import_electron.ipcRenderer.invoke("projects:save", id, spec),
  projects_rename: (id, name) => import_electron.ipcRenderer.invoke("projects:rename", id, name),
  projects_delete: (id) => import_electron.ipcRenderer.invoke("projects:delete", id),
  projects_snapshot: (id, label) => import_electron.ipcRenderer.invoke("projects:snapshot", id, label),
  dialog_pick: (pick) => import_electron.ipcRenderer.invoke("dialog:pick", pick),
  dialog_openFile: (pick) => import_electron.ipcRenderer.invoke("dialog:openFile", pick),
  file_readDataUrl: (filePath) => import_electron.ipcRenderer.invoke("file:readDataUrl", filePath),
  export_project: (id, target) => import_electron.ipcRenderer.invoke("export:project", id, target)
};
import_electron.contextBridge.exposeInMainWorld("uwe", api);
//# sourceMappingURL=index.cjs.map