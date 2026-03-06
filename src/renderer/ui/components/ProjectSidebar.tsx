import React, { useCallback, useEffect, useState } from "react";
import { useStore } from "../../state/store";

type ProjectSummary = { id: string; name: string; updatedAt: string };

function formatDate(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleString();
  } catch {
    return iso;
  }
}

export default function ProjectSidebar() {
  const loadProject = useStore((s) => s.loadProject);
  const createProject = useStore((s) => s.createProject);
  const notify = useStore((s) => s.notify);
  const renameProject = useStore((s) => s.renameProject);
  const projectId = useStore((s) => s.projectId);

  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [name, setName] = useState("");
  const hasIpc = typeof window !== "undefined" && (window as any).uwe;

  const refresh = useCallback(async () => {
    if (!hasIpc) {
      setProjects([]);
      return;
    }
    const p = await window.uwe.projects_list();
    setProjects(p as any);
  }, [hasIpc]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (hasIpc) refresh();
  }, [projectId, hasIpc, refresh]);

  return (
    <div className="content">
      <div className="sectionTitle">Projets</div>

      <div className="field" style={{ marginBottom: 10 }}>
        <label>Créer un projet</label>
        <div style={{ display: "flex", gap: 8 }}>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nom du site" />
          <button
            className="btn primary"
            onClick={async () => {
              await createProject(name || "Nouveau projet");
              setName("");
              if (hasIpc) await refresh();
            }}
          >
            Créer
          </button>
        </div>
      </div>

      {!hasIpc ? (
        <div className="card" style={{ marginBottom: 10, fontSize: 12 }}>
          Mode local actif : la liste des projets est indisponible sans IPC.
        </div>
      ) : null}

      <div className="list" role="list">
        {projects.map((p) => (
          <div key={p.id} className="item" role="listitem">
            <div className="meta">
              <div className="name">{p.name}</div>
              <div className="sub">{formatDate(p.updatedAt)}</div>
            </div>
            <div className="itemActions">
              <button className="btn" onClick={() => loadProject(p.id)}>
                Ouvrir
              </button>
              <button
                className="btn"
                onClick={async () => {
                  const next = prompt("Nouveau nom du projet", p.name);
                  if (!next) return;
                  await renameProject(p.id, next);
                  await refresh();
                }}
              >
                Renommer
              </button>
              <button
                className="btn danger"
                onClick={async () => {
                  if (!hasIpc) {
                    notify("Mode local", "Suppression indisponible sans IPC.");
                    return;
                  }
                  if (!confirm("Supprimer ce projet ?")) return;
                  await window.uwe.projects_delete(p.id);
                  await refresh();
                }}
              >
                Suppr.
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

