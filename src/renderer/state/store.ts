import { create } from "zustand";
import type { PageSpec, AnyNode } from "../model/types";
import { History } from "./history";
import { defaultProjectSpec } from "../model/defaultProject";

type Device = "mobile" | "tablet" | "desktop";
type StyleScope = "base" | Device;

type Toast = { title: string; desc?: string; at: number } | null;

type LeftTab = "project" | "structure" | "components";
type UiMode = "standard" | "focus";
type UiDrawer = "none" | "left" | "right";

type UiState = {
  mode: UiMode;
  leftOpen: boolean;
  rightOpen: boolean;
  leftWidth: number;
  rightWidth: number;
  leftTab: LeftTab;
  drawer: UiDrawer;
};

const UI_STORAGE_KEY = "uwe.ui";
function loadUi(): UiState {
  try {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem(UI_STORAGE_KEY) : null;
    if (raw) {
      const v = JSON.parse(raw) as Partial<UiState>;
      return {
        mode: v.mode === "focus" ? "focus" : "standard",
        leftOpen: typeof v.leftOpen === "boolean" ? v.leftOpen : true,
        rightOpen: typeof v.rightOpen === "boolean" ? v.rightOpen : true,
        leftWidth: typeof v.leftWidth === "number" ? v.leftWidth : 280,
        rightWidth: typeof v.rightWidth === "number" ? v.rightWidth : 340,
        leftTab: v.leftTab === "structure" || v.leftTab === "components" || v.leftTab === "project" ? v.leftTab : "project",
        drawer: v.drawer === "left" || v.drawer === "right" ? v.drawer : "none",
      };
    }
  } catch {
    // ignore
  }
  return { mode: "standard", leftOpen: true, rightOpen: true, leftWidth: 280, rightWidth: 340, leftTab: "project", drawer: "none" };
}

function persistUi(ui: UiState) {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(UI_STORAGE_KEY, JSON.stringify(ui));
  } catch {
    // ignore
  }
}

const CONTINUOUS_EDIT_KEYS = new Set(["text", "title", "body", "label", "href", "name", "alt", "submitLabel"]);
let lastEditAt = 0;
let lastEditNodeId: string | null = null;

type Store = {
  projectId: string | null;
  projectName: string;
  spec: PageSpec | null;
  history: History<PageSpec> | null;
  selectedId: string | null;
  device: Device;
  toast: Toast;
  commandBar: { exportOpen: boolean };
  spaceDown: boolean;
  ui: UiState;

  init: () => Promise<void>;
  loadProject: (id: string) => Promise<void>;
  createProject: (name: string) => Promise<void>;
  save: () => Promise<void>;
  snapshot: (label?: string) => Promise<void>;
  exportFolder: () => Promise<void>;
  exportZip: () => Promise<void>;
  renameProject: (id: string, name: string) => Promise<void>;

  setDevice: (d: Device) => void;
  setSpaceDown: (down: boolean) => void;

  // UI shell
  setUi: (patch: Partial<UiState>) => void;
  setLeftWidth: (w: number) => void;
  setRightWidth: (w: number) => void;
  setLeftTab: (tab: LeftTab) => void;
  toggleLeftPanel: (open?: boolean) => void;
  toggleRightPanel: (open?: boolean) => void;
  toggleFocus: (on?: boolean) => void;
  openDrawer: (side: Exclude<UiDrawer, "none">) => void;
  closeDrawer: () => void;

  select: (id: string | null) => void;
  updateNodeProps: (id: string, patch: any) => void;
  updateNodeStyle: (id: string, patch: Record<string, any>, scope?: StyleScope) => void;
  resetNodeStyle: (id: string, keys: string[], scope?: StyleScope) => void;
  resetAllNodeStyles: (id: string, scope?: StyleScope) => void;
  updateTokens: (patch: any) => void;
  updateMeta: (patch: Partial<PageSpec["meta"]>) => void;
  addChildNode: (parentId: string, node: AnyNode) => void;
  moveNode: (dragId: string, targetId: string, position: "before" | "after" | "inside") => void;
  moveNodeBy: (id: string, dir: "up" | "down") => void;
  deleteNode: (id: string) => void;
  renameNode: (id: string, name: string) => void;
  duplicateNode: (id: string) => void;
  wrapNode: (id: string) => void;

  undo: () => void;
  redo: () => void;

  setExportMenu: (open: boolean) => void;
  toggleExportMenu: () => void;

  notify: (title: string, desc?: string) => void;
  clearToast: () => void;
};

function deepClone<T>(v: T): T {
  return structuredClone(v);
}

function resolveSelection(spec: PageSpec | null, selectedId: string | null): string | null {
  if (!spec) return null;
  if (selectedId && spec.nodes[selectedId]) return selectedId;
  return spec.rootId;
}

export const useStore = create<Store>((set, get) => ({
  projectId: null,
  projectName: "",
  spec: null,
  history: null,
  selectedId: null,
  device: "desktop",
  toast: null,
  commandBar: { exportOpen: false },
  spaceDown: false,
  ui: loadUi(),

  setUi(patch) {
    set((s) => {
      const next = { ...s.ui, ...patch };
      persistUi(next);
      return { ui: next };
    });
  },

  setLeftWidth(w) {
    const clamped = Math.max(220, Math.min(520, Math.round(w)));
    get().setUi({ leftWidth: clamped });
  },

  setRightWidth(w) {
    const clamped = Math.max(260, Math.min(560, Math.round(w)));
    get().setUi({ rightWidth: clamped });
  },

  setLeftTab(tab) {
    get().setUi({ leftTab: tab });
  },

  toggleLeftPanel(open) {
    const next = typeof open === "boolean" ? open : !get().ui.leftOpen;
    get().setUi({ leftOpen: next });
  },

  toggleRightPanel(open) {
    const next = typeof open === "boolean" ? open : !get().ui.rightOpen;
    get().setUi({ rightOpen: next });
  },

  toggleFocus(on) {
    const next = typeof on === "boolean" ? on : get().ui.mode !== "focus";
    get().setUi({ mode: next ? "focus" : "standard", drawer: "none" });
  },

  openDrawer(side) {
    get().setUi({ drawer: side });
  },

  closeDrawer() {
    get().setUi({ drawer: "none" });
  },


  async init() {
    try {
      if (typeof window !== "undefined" && (window as any).uwe) {
        const list = await window.uwe.projects_list();
        if (list.length > 0) {
          await get().loadProject(list[0].id);
        } else {
          await get().createProject("Nouveau projet");
        }
        return;
      }
    } catch {
      // fall through to local fallback
    }

    // Fallback: local in-memory project (keeps editor usable if IPC is unavailable)
    const spec = defaultProjectSpec("Nouveau projet");
    set({
      projectId: "local",
      projectName: spec.meta.name,
      spec,
      history: new History<PageSpec>(deepClone(spec)),
      selectedId: spec.rootId,
    });
    get().notify("Mode local", "IPC indisponible, travail non sauvegardé.");
  },

  async loadProject(id) {
    if (typeof window === "undefined" || !(window as any).uwe) {
      get().notify("Mode local", "Chargement indisponible sans IPC.");
      return;
    }
    const data = await window.uwe.projects_load(id);
    const spec = data.spec as PageSpec;
    set({
      projectId: id,
      projectName: data.meta.name,
      spec,
      history: new History<PageSpec>(deepClone(spec)),
      selectedId: spec.rootId,
    });
  },

  async createProject(name) {
    if (typeof window === "undefined" || !(window as any).uwe) {
      const spec = defaultProjectSpec(name.trim() || "Nouveau projet");
      set({
        projectId: "local",
        projectName: spec.meta.name,
        spec,
        history: new History<PageSpec>(deepClone(spec)),
        selectedId: spec.rootId,
      });
      get().notify("Projet local", "Créé en mémoire (non sauvegardé).");
      return;
    }
    const id = await window.uwe.projects_create(name);
    await get().loadProject(id);
    get().notify("Projet créé", "Template initial appliqué.");
  },

  async save() {
    const { projectId, spec } = get();
    if (!projectId || !spec) {
      get().notify("Aucun projet", "Créez ou ouvrez un projet.");
      return;
    }
    if (typeof window === "undefined" || !(window as any).uwe) {
      get().notify("Mode local", "Sauvegarde indisponible sans IPC.");
      return;
    }
    await window.uwe.projects_save(projectId, spec);
    get().notify("Sauvegardé", "Écriture locale + meta update.");
  },

  async snapshot(label) {
    const { projectId } = get();
    if (!projectId) {
      get().notify("Aucun projet", "Créez ou ouvrez un projet.");
      return;
    }
    if (typeof window === "undefined" || !(window as any).uwe) {
      get().notify("Mode local", "Snapshot indisponible sans IPC.");
      return;
    }
    await window.uwe.projects_snapshot(projectId, label);
    get().notify("Snapshot", label ? `Créé: ${label}` : "Snapshot créé.");
  },

  async exportFolder() {
    const { projectId, spec } = get();
    if (!projectId || !spec) {
      get().notify("Aucun projet", "Créez ou ouvrez un projet.");
      return;
    }
    if (typeof window === "undefined" || !(window as any).uwe) {
      get().notify("Mode local", "Export indisponible sans IPC.");
      return;
    }
    const folder = await window.uwe.dialog_pick({
      kind: "folder",
      title: "Choisir le dossier d'export",
    });
    if (!folder) return;
    const r = await window.uwe.export_project(projectId, { kind: "folder", outputPath: folder });
    get().notify("Export terminé", `${r.files} fichiers • ${(r.bytes / 1024).toFixed(1)} Ko`);
  },

  async exportZip() {
    const { projectId, projectName, spec } = get();
    if (!projectId || !spec) {
      get().notify("Aucun projet", "Créez ou ouvrez un projet.");
      return;
    }
    if (typeof window === "undefined" || !(window as any).uwe) {
      get().notify("Mode local", "Export ZIP indisponible sans IPC.");
      return;
    }
    const safeName = (projectName || "site").replace(/[^a-zA-Z0-9-_]+/g, "_");
    const file = await window.uwe.dialog_pick({
      kind: "file",
      title: "Exporter en ZIP",
      defaultPath: `${safeName}.zip`,
      filters: [{ name: "ZIP", extensions: ["zip"] }],
    });
    if (!file) return;
    const r = await window.uwe.export_project(projectId, { kind: "zip", outputPath: file });
    get().notify("Export terminé", `${(r.bytes / 1024).toFixed(1)} Ko`);
  },

  async renameProject(id, name) {
    const st = get();
    const trimmed = name.trim();
    if (!trimmed) {
      get().notify("Nom invalide", "Le nom ne peut pas être vide.");
      return;
    }
    if (typeof window === "undefined" || !(window as any).uwe) {
      if (!st.spec || !st.history) return;
      const next = deepClone(st.spec);
      next.meta.name = trimmed;
      st.history.push(next);
      set({ spec: next, projectName: trimmed });
      get().notify("Renommé", trimmed);
      return;
    }
    await window.uwe.projects_rename(id, trimmed);
    if (st.spec && st.history) {
      const next = deepClone(st.spec);
      next.meta.name = trimmed;
      st.history.push(next);
      set({ spec: next, projectName: trimmed });
    } else {
      set({ projectName: trimmed });
    }
    get().notify("Renommé", trimmed);
  },

  setDevice(d) {
    set({ device: d });
  },

  setSpaceDown(down) {
    set({ spaceDown: down });
  },

  select(id) {
    set({ selectedId: id });
  },

  updateNodeProps(id, patch) {
    const st = get();
    if (!st.spec || !st.history) return;
    const next = deepClone(st.spec);
    const node = next.nodes[id] as any;
    if (!node) return;
    node.props = { ...node.props, ...patch };
    const now = Date.now();
    const patchKeys = Object.keys(patch || {});
    const continuous = patchKeys.length > 0 && patchKeys.every((k) => CONTINUOUS_EDIT_KEYS.has(k));
    const canCoalesce =
      continuous &&
      lastEditNodeId === id &&
      now - lastEditAt < 600 &&
      !st.history.canRedo();

    if (canCoalesce) {
      st.history.replace(next);
    } else {
      st.history.push(next);
    }
    lastEditAt = now;
    lastEditNodeId = id;
    set({ spec: next });
  },

  updateNodeStyle(id, patch, scope) {
    const st = get();
    if (!st.spec || !st.history) return;
    const next = deepClone(st.spec);
    const resolved = scope ?? st.device;
    next.styles = next.styles ?? {};
    const nodeStyles = next.styles[id] ?? {};
    const prev = nodeStyles[resolved] ?? {};
    const merged: Record<string, any> = { ...prev };
    for (const [k, v] of Object.entries(patch ?? {})) {
      if (v === undefined) continue;
      merged[k] = v;
    }
    nodeStyles[resolved] = merged;
    next.styles[id] = nodeStyles;
    st.history.push(next);
    set({ spec: next });
  },

  resetNodeStyle(id, keys, scope) {
    const st = get();
    if (!st.spec || !st.history) return;
    const next = deepClone(st.spec);
    const resolved = scope ?? st.device;
    const nodeStyles = next.styles?.[id];
    if (!nodeStyles || !nodeStyles[resolved]) return;
    const scopeStyles = { ...nodeStyles[resolved] };
    keys.forEach((k) => delete scopeStyles[k]);
    if (Object.keys(scopeStyles).length === 0) {
      delete nodeStyles[resolved];
    } else {
      nodeStyles[resolved] = scopeStyles;
    }
    if (Object.keys(nodeStyles).length === 0) {
      delete next.styles?.[id];
    } else if (next.styles) {
      next.styles[id] = nodeStyles;
    }
    st.history.push(next);
    set({ spec: next });
  },

  resetAllNodeStyles(id, scope) {
    const st = get();
    if (!st.spec || !st.history) return;
    const next = deepClone(st.spec);
    const resolved = scope ?? st.device;
    const nodeStyles = next.styles?.[id];
    if (!nodeStyles) return;
    delete nodeStyles[resolved];
    if (Object.keys(nodeStyles).length === 0) {
      delete next.styles?.[id];
    } else if (next.styles) {
      next.styles[id] = nodeStyles;
    }
    st.history.push(next);
    set({ spec: next });
  },

  updateTokens(patch) {
    const st = get();
    if (!st.spec || !st.history) return;
    const next = deepClone(st.spec);
    next.tokens = { ...next.tokens, ...patch };
    st.history.push(next);
    set({ spec: next });
  },

  updateMeta(patch) {
    const st = get();
    if (!st.spec || !st.history) return;
    const next = deepClone(st.spec);
    next.meta = { ...next.meta, ...patch };
    st.history.push(next);
    set({ spec: next });
  },

  addChildNode(parentId, node) {
    const st = get();
    if (!st.spec || !st.history) return;
    const next = deepClone(st.spec);
    next.nodes[node.id] = node as any;
    const parent = next.nodes[parentId] as any;
    parent.children = parent.children ?? [];
    parent.children.push(node.id);
    st.history.push(next);
    set({ spec: next, selectedId: node.id });
  },

  moveNode(dragId, targetId, position) {
    const st = get();
    if (!st.spec || !st.history) return;
    if (dragId === st.spec.rootId || dragId === targetId) return;

    const next = deepClone(st.spec);
    const parentMap = new Map<string, string>();
    for (const n of Object.values(next.nodes) as any[]) {
      (n.children ?? []).forEach((cid: string) => parentMap.set(cid, n.id));
    }

    let cur: string | undefined = targetId;
    while (cur) {
      if (cur === dragId) return; // prevent dropping into own subtree
      cur = parentMap.get(cur);
    }

    const dragParentId = parentMap.get(dragId);
    if (!dragParentId) return;
    const dragParent = next.nodes[dragParentId] as any;
    if (!dragParent?.children) return;
    dragParent.children = dragParent.children.filter((cid: string) => cid !== dragId);

    let targetParentId = parentMap.get(targetId) ?? st.spec.rootId;
    if (position === "inside") {
      targetParentId = targetId;
    }
    const targetParent = next.nodes[targetParentId] as any;
    if (!targetParent) return;
    targetParent.children = targetParent.children ?? [];

    if (position === "inside") {
      targetParent.children.push(dragId);
    } else {
      const beforeIndex = targetParent.children.indexOf(targetId);
      const insertAt =
        beforeIndex >= 0
          ? position === "before"
            ? beforeIndex
            : beforeIndex + 1
          : targetParent.children.length;
      targetParent.children.splice(insertAt, 0, dragId);
    }

    st.history.push(next);
    set({ spec: next, selectedId: dragId });
  },

  moveNodeBy(id, dir) {
    const st = get();
    if (!st.spec || !st.history) return;
    if (id === st.spec.rootId) return;
    const next = deepClone(st.spec);
    const parentMap = new Map<string, string>();
    for (const n of Object.values(next.nodes) as any[]) {
      (n.children ?? []).forEach((cid: string) => parentMap.set(cid, n.id));
    }
    const parentId = parentMap.get(id);
    if (!parentId) return;
    const parent = next.nodes[parentId] as any;
    if (!parent?.children) return;
    const idx = parent.children.indexOf(id);
    if (idx < 0) return;
    const nextIdx = dir === "up" ? idx - 1 : idx + 1;
    if (nextIdx < 0 || nextIdx >= parent.children.length) return;
    parent.children.splice(idx, 1);
    parent.children.splice(nextIdx, 0, id);
    st.history.push(next);
    set({ spec: next, selectedId: id });
  },

  deleteNode(id) {
    const st = get();
    if (!st.spec || !st.history) return;
    const next = deepClone(st.spec);

    // remove reference from any parent children list
    for (const n of Object.values(next.nodes) as any[]) {
      if (!n.children) continue;
      n.children = n.children.filter((cid: string) => cid !== id);
    }
    // delete subtree
    const del = (nid: string) => {
      const node = next.nodes[nid] as any;
      if (!node) return;
      (node.children ?? []).forEach((c: string) => del(c));
      delete next.nodes[nid];
      delete next.styles?.[nid];
    };
    del(id);

    st.history.push(next);
    set({ spec: next, selectedId: next.rootId });
  },

  renameNode(id, name) {
    const st = get();
    if (!st.spec || !st.history) return;
    const trimmed = name.trim();
    if (!trimmed) return;
    const next = deepClone(st.spec);
    const node = next.nodes[id] as any;
    if (!node) return;
    node.name = trimmed;
    st.history.push(next);
    set({ spec: next });
  },

  duplicateNode(id) {
    const st = get();
    if (!st.spec || !st.history) return;
    if (id === st.spec.rootId) return;
    const next = deepClone(st.spec);
    const parentMap = new Map<string, string>();
    for (const n of Object.values(next.nodes) as any[]) {
      (n.children ?? []).forEach((cid: string) => parentMap.set(cid, n.id));
    }
    const parentId = parentMap.get(id);
    if (!parentId) return;
    const parent = next.nodes[parentId] as any;
    if (!parent?.children) return;
    const source = next.nodes[id] as any;
    if (!source) return;

    const idMap = new Map<string, string>();
    const cloneNode = (nodeId: string): string => {
      const node = next.nodes[nodeId] as any;
      const newId = crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2);
      idMap.set(nodeId, newId);
      const cloned = { ...node, id: newId };
      if (node.children) {
        cloned.children = node.children.map((cid: string) => cloneNode(cid));
      }
      next.nodes[newId] = cloned;
      if (next.styles?.[nodeId]) {
        next.styles = next.styles ?? {};
        next.styles[newId] = deepClone(next.styles[nodeId]);
      }
      return newId;
    };

    const newRootId = cloneNode(id);
    const insertAt = parent.children.indexOf(id);
    parent.children.splice(insertAt + 1, 0, newRootId);

    st.history.push(next);
    set({ spec: next, selectedId: newRootId });
  },

  wrapNode(id) {
    const st = get();
    if (!st.spec || !st.history) return;
    if (id === st.spec.rootId) return;
    const next = deepClone(st.spec);
    const parentMap = new Map<string, string>();
    for (const n of Object.values(next.nodes) as any[]) {
      (n.children ?? []).forEach((cid: string) => parentMap.set(cid, n.id));
    }
    const parentId = parentMap.get(id);
    if (!parentId) return;
    const parent = next.nodes[parentId] as any;
    if (!parent?.children) return;

    const wrapperId = crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2);
    next.nodes[wrapperId] = {
      id: wrapperId,
      type: "section",
      props: { background: "plain", paddingY: 32 },
      children: [id],
    } as any;

    const idx = parent.children.indexOf(id);
    if (idx < 0) return;
    parent.children.splice(idx, 1, wrapperId);

    st.history.push(next);
    set({ spec: next, selectedId: wrapperId });
  },

  undo() {
    const st = get();
    if (!st.history) return;
    const next = st.history.undo();
    const spec = deepClone(next);
    set({ spec, selectedId: resolveSelection(spec, st.selectedId) });
  },

  redo() {
    const st = get();
    if (!st.history) return;
    const next = st.history.redo();
    const spec = deepClone(next);
    set({ spec, selectedId: resolveSelection(spec, st.selectedId) });
  },

  setExportMenu(open) {
    set((state) => ({ commandBar: { ...state.commandBar, exportOpen: open } }));
  },

  toggleExportMenu() {
    set((state) => ({ commandBar: { ...state.commandBar, exportOpen: !state.commandBar.exportOpen } }));
  },

  notify(title, desc) {
    set({ toast: { title, desc, at: Date.now() } });
    setTimeout(() => {
      const cur = get().toast;
      if (cur && Date.now() - cur.at >= 2800) set({ toast: null });
    }, 3000);
  },

  clearToast() {
    set({ toast: null });
  },
}));

