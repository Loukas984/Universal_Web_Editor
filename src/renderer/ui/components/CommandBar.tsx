import React, { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useStore } from "../../state/store";
import type { AnyNode } from "../../model/types";
import { getIssues } from "../../engine/validators/issues";

function snippet(value: string, max = 18) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max - 1)}…`;
}

function labelForCrumb(node: AnyNode, isRoot = false) {
  if (isRoot) return "Page";
  switch (node.type) {
    case "section":
      return node.props.id ? `Section #${node.props.id}` : "Section";
    case "columns":
      return node.props.columns ? `Columns (${node.props.columns})` : "Columns";
    case "button": {
      const label = node.props.label ? ` \"${snippet(node.props.label, 16)}\"` : "";
      return `Button${label}`;
    }
    case "text": {
      const tag = node.props.tag;
      const base = tag === "h1" || tag === "h2" || tag === "h3" ? "Title" : "Text";
      const text = node.props.text ? ` \"${snippet(node.props.text, 18)}\"` : "";
      return `${base}${text}`;
    }
    case "image": {
      const alt = node.props.alt ? ` \"${snippet(node.props.alt, 16)}\"` : "";
      return `Image${alt}`;
    }
    case "card": {
      const title = node.props.title ? ` \"${snippet(node.props.title, 16)}\"` : "";
      return `Card${title}`;
    }
    case "form":
      return "Form";
    case "input": {
      const label = node.props.label ? ` \"${snippet(node.props.label, 16)}\"` : "";
      return `Field${label}`;
    }
    default:
      return "Node";
  }
}

export default function CommandBar() {
  const { t } = useTranslation();
  const spec = useStore((s) => s.spec);
  const history = useStore((s) => s.history);
  const selectedId = useStore((s) => s.selectedId);
  const select = useStore((s) => s.select);
  const projectName = useStore((s) => s.projectName);
  const projectId = useStore((s) => s.projectId);
  const createProject = useStore((s) => s.createProject);
  const renameProject = useStore((s) => s.renameProject);
  const save = useStore((s) => s.save);
  const snapshot = useStore((s) => s.snapshot);
  const exportFolder = useStore((s) => s.exportFolder);
  const exportZip = useStore((s) => s.exportZip);
  const undo = useStore((s) => s.undo);
  const redo = useStore((s) => s.redo);
  const exportOpen = useStore((s) => s.commandBar.exportOpen);
  const setExportMenu = useStore((s) => s.setExportMenu);
  const toggleExportMenu = useStore((s) => s.toggleExportMenu);
  const [newOpen, setNewOpen] = useState(false);

  const issues = useMemo(() => (spec ? getIssues(spec) : []), [spec]);
  const dirty = !!history?.canUndo();

  const crumbs = useMemo(() => {
    if (!spec) return [] as { id: string; label: string }[];
    if (!selectedId) {
      return [{ id: spec.rootId, label: "Root" }];
    }
    const parentMap = new Map<string, string>();
    for (const n of Object.values(spec.nodes) as any[]) {
      (n.children ?? []).forEach((cid: string) => parentMap.set(cid, n.id));
    }
    const path: string[] = [];
    let cur: string | undefined = selectedId;
    while (cur) {
      path.unshift(cur);
      cur = parentMap.get(cur);
    }
    return path.map((id) => ({
      id,
      label: labelForCrumb(spec.nodes[id] as AnyNode, id === spec.rootId),
    }));
  }, [spec, selectedId]);

  const exportRef = useRef<HTMLDivElement | null>(null);
  const newRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!exportOpen) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (!target || !exportRef.current) return;
      if (!exportRef.current.contains(target)) setExportMenu(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [exportOpen, setExportMenu]);

  useEffect(() => {
    if (!newOpen) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (!target || !newRef.current) return;
      if (!newRef.current.contains(target)) setNewOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [newOpen]);

  const openIssues = () => {
    window.dispatchEvent(new CustomEvent("uwe-open-issues"));
    const el = document.getElementById("uwe-issues-panel");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="commandBar">
      <div className="commandBar-left">
        <div className="brandMark">
          <div className="brandTitle">{t("appName")}</div>
          <div className="brandSub">Éditeur offline • Export propre</div>
        </div>
        <div className="projectBlock">
          <div className="projectName">{projectName || "Sans nom"}</div>
          <div className="projectActions">
            <div className="splitButton" ref={newRef}>
              <button className="btn ghost" onClick={() => setNewOpen((v) => !v)}>
                Nouveau
              </button>
              {newOpen ? (
                <div className="menu left">
                  <button className="menuItem" onClick={() => { createProject("Nouveau projet"); setNewOpen(false); }}>
                    Nouveau projet
                  </button>
                  <button className="menuItem" disabled>
                    Nouveau template (bientôt)
                  </button>
                </div>
              ) : null}
            </div>
            <button
              className="btn ghost"
              onClick={async () => {
                if (!projectId) return;
                const next = prompt("Nouveau nom du projet", projectName || "");
                if (!next) return;
                await renameProject(projectId, next);
              }}
              disabled={!projectId}
            >
              Renommer
            </button>
          </div>
        </div>
      </div>

      <div className="commandBar-center">
        <div className="breadcrumbs">
          {crumbs.map((c, idx) => (
            <button key={c.id} className="crumb" onClick={() => select(c.id)}>
              {c.label}{idx < crumbs.length - 1 ? " ›" : ""}
            </button>
          ))}
        </div>
        <div className={`statusPill ${dirty ? "dirty" : "saved"}`}>{dirty ? "Dirty" : "Saved"}</div>
        <button className="badge issue" onClick={openIssues}>
          Issues {issues.length}
        </button>
      </div>

      <div className="commandBar-right">
        <div className="splitButton" ref={exportRef}>
          <button className="btn primary" onClick={() => exportZip()} disabled={!projectId || !spec}>Export ZIP</button>
          <button
            className="btn primary splitToggle"
            onClick={() => toggleExportMenu()}
            aria-expanded={exportOpen}
          >
            ▾
          </button>
          {exportOpen ? (
            <div className="menu">
              <button className="menuItem" onClick={() => { exportZip(); setExportMenu(false); }}>
                ZIP
              </button>
              <button className="menuItem" onClick={() => { exportFolder(); setExportMenu(false); }}>
                Dossier
              </button>
              <button className="menuItem" onClick={() => setExportMenu(false)}>
                Options
              </button>
            </div>
          ) : null}
        </div>

        <button className="btn" onClick={save} disabled={!projectId || !spec}>Save</button>
        <button className="btn" onClick={() => snapshot()} disabled={!projectId}>Snapshot</button>
        <button className="btn" onClick={undo} disabled={!history?.canUndo()}>Undo</button>
        <button className="btn" onClick={redo} disabled={!history?.canRedo()}>Redo</button>
        <button className="btn ghost">⋯</button>
      </div>
    </div>
  );
}
