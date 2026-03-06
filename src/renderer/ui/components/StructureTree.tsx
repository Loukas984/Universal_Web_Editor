import React, { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "../../state/store";
import type { AnyNode } from "../../model/types";
import { getIssues, issuesByNode } from "../../engine/validators/issues";

function labelFor(node: AnyNode) {
  if (node.name && node.name.trim()) return node.name;
  switch (node.type) {
    case "text":
      return (node.props.text || "Texte").slice(0, 28);
    case "button":
      return node.props.label || "Bouton";
    case "image":
      return node.props.alt || "Image";
    case "card":
      return node.props.title || "Card";
    case "section":
      return node.props.id ? `#${node.props.id}` : "Section";
    case "columns":
      return `Colonnes (${node.props.columns})`;
    case "form":
      return "Formulaire";
    case "input":
      return node.props.label || "Champ";
    default:
      return "Node";
  }
}

export default function StructureTree() {
  const spec = useStore((s) => s.spec);
  const selectedId = useStore((s) => s.selectedId);
  const device = useStore((s) => s.device);
  const select = useStore((s) => s.select);
  const deleteNode = useStore((s) => s.deleteNode);
  const duplicateNode = useStore((s) => s.duplicateNode);
  const moveNodeBy = useStore((s) => s.moveNodeBy);
  const renameNode = useStore((s) => s.renameNode);

  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const listRef = useRef<HTMLDivElement | null>(null);

  const { entries, parentMap } = useMemo(() => {
    if (!spec) return { entries: [], parentMap: new Map<string, string>() };
    const rows: { id: string; depth: number; node: AnyNode }[] = [];
    const map = new Map<string, string>();
    const walk = (id: string, depth: number) => {
      const node = spec.nodes[id] as AnyNode | undefined;
      if (!node) return;
      rows.push({ id, depth, node });
      (node.children ?? []).forEach((cid) => {
        map.set(cid, id);
        walk(cid, depth + 1);
      });
    };
    walk(spec.rootId, 0);
    return { entries: rows, parentMap: map };
  }, [spec]);

  const issues = useMemo(() => (spec ? getIssues(spec) : []), [spec]);
  const issueMap = useMemo(() => issuesByNode(issues), [issues]);

  const breadcrumbs = useMemo(() => {
    if (!spec || !selectedId) return [] as { id: string; label: string }[];
    const path: string[] = [];
    let cur: string | undefined = selectedId;
    while (cur) {
      path.unshift(cur);
      cur = parentMap.get(cur);
    }
    return path.map((id) => ({ id, label: id === spec.rootId ? "Root" : labelFor(spec.nodes[id] as AnyNode) }));
  }, [parentMap, selectedId, spec]);

  const filtered = useMemo(() => {
    if (!search.trim()) return entries;
    const q = search.toLowerCase();
    return entries.filter((row) => {
      const label = labelFor(row.node).toLowerCase();
      return label.includes(q) || row.node.type.toLowerCase().includes(q) || row.id.toLowerCase().includes(q);
    });
  }, [entries, search]);

  const allowedOvrTypes = new Set(["section", "columns", "card"]);
  const getOverrideCount = (id: string) => {
    const scope = spec?.styles?.[id]?.[device];
    return scope ? Object.keys(scope).length : 0;
  };

  useEffect(() => {
    if (!selectedId) return;
    const el = document.getElementById(`tree-row-${selectedId}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [selectedId]);

  if (!spec) {
    return <div className="card">Aucun projet chargé.</div>;
  }

  return (
    <div className="treeWrap">
      <div className="treeHeader">
        <input
          className="treeSearch"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher..."
        />
        <div className="treeBreadcrumbs">
          {breadcrumbs.length === 0 ? (
            <span className="crumb muted">Aucune sélection</span>
          ) : (
            breadcrumbs.map((c, idx) => (
              <button key={c.id} className="crumb" onClick={() => select(c.id)}>
                {c.label}{idx < breadcrumbs.length - 1 ? " /" : ""}
              </button>
            ))
          )}
        </div>
      </div>

      <div className="tree" ref={listRef}>
        {filtered.map((row) => {
          const issueCount = issueMap.get(row.id)?.length ?? 0;
          const overrideCount = getOverrideCount(row.id);
          const showOvr = overrideCount > 0 && allowedOvrTypes.has(row.node.type);
          const isEditing = editingId === row.id;
          return (
            <div
              key={row.id}
              id={`tree-row-${row.id}`}
              className="treeRow"
              style={{ paddingLeft: 6 + row.depth * 14 }}
            >
              <button
                className={"treeItem " + (row.id === selectedId ? "active" : "")}
                onClick={() => select(row.id)}
              >
                <span className="treeType">{row.node.type}</span>
                {isEditing ? (
                  <input
                    className="treeRename"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        renameNode(row.id, draft);
                        setEditingId(null);
                      }
                    }}
                    onBlur={() => {
                      renameNode(row.id, draft);
                      setEditingId(null);
                    }}
                    autoFocus
                  />
                ) : (
                  <span className="treeLabel">{labelFor(row.node)}</span>
                )}
                <span className="treeBadges">
                  {showOvr ? (
                    <span className="badge ovr compact" title={`${overrideCount} overrides ${device}`}>
                      OVR
                    </span>
                  ) : null}
                  {issueCount > 0 ? (
                    <span className="badge issue compact" title={`${issueCount} issues`}>
                      ISSUE {issueCount}
                    </span>
                  ) : null}
                </span>
              </button>
              <div className="treeActions">
                <button
                  className="btn ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingId(row.id);
                    setDraft(row.node.name ?? labelFor(row.node));
                  }}
                >
                  Rename
                </button>
                <button
                  className="btn ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    duplicateNode(row.id);
                  }}
                >
                  Dup
                </button>
                <button
                  className="btn ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    moveNodeBy(row.id, "up");
                  }}
                >
                  ?
                </button>
                <button
                  className="btn ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    moveNodeBy(row.id, "down");
                  }}
                >
                  ?
                </button>
                {row.id !== spec.rootId ? (
                  <button
                    className="btn danger"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNode(row.id);
                    }}
                  >
                    Del
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}


