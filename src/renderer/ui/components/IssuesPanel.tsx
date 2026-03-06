import React, { useMemo } from "react";
import { useStore } from "../../state/store";
import { getIssues } from "../../engine/validators/issues";

export default function IssuesPanel() {
  const spec = useStore((s) => s.spec);
  const select = useStore((s) => s.select);
  const updateMeta = useStore((s) => s.updateMeta);
  const updateNodeProps = useStore((s) => s.updateNodeProps);

  const issues = useMemo(() => (spec ? getIssues(spec) : []), [spec]);

  if (!spec) {
    return <div className="card">Aucun projet chargé.</div>;
  }

  const focusNode = (id: string) => {
    select(id);
    const el = document.getElementById(`tree-row-${id}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const fixIssue = (issue: ReturnType<typeof getIssues>[number]) => {
    if (!spec) return;
    switch (issue.fixable) {
      case "meta-lang":
        updateMeta({ lang: spec.meta.lang?.trim() ? spec.meta.lang : "fr" });
        return;
      case "meta-title":
        updateMeta({ title: spec.meta.title?.trim() ? spec.meta.title : spec.meta.name || "Nouveau projet" });
        return;
      case "image-alt":
        if (issue.nodeId) updateNodeProps(issue.nodeId, { alt: "Image" });
        return;
      default:
        return;
    }
  };

  return (
    <div id="uwe-issues-panel" className="issuesPanel">
      <div className="issuesHeader">
        <div className="issuesTitle">Issues</div>
        <div className="badge">{issues.length}</div>
      </div>
      {issues.length === 0 ? (
        <div className="card">Aucune issue détectée.</div>
      ) : (
        <div className="issuesList">
          {issues.map((issue, i) => (
            <div
              key={`${issue.code}-${i}`}
              className={`issueItem ${issue.nodeId ? "clickable" : ""}`}
              onClick={() => issue.nodeId && focusNode(issue.nodeId)}
              role={issue.nodeId ? "button" : undefined}
              tabIndex={issue.nodeId ? 0 : undefined}
              onKeyDown={(e) => {
                if (!issue.nodeId) return;
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  focusNode(issue.nodeId);
                }
              }}
            >
              <div className="issueMeta">
                <div className="issueCode">{issue.code}</div>
                <div className="issueMessage">{issue.message}{issue.nodeId ? ` • ${issue.nodeId}` : ""}</div>
              </div>
              <div className="issueActions">
                {issue.nodeId ? (
                  <button className="btn" onClick={(e) => { e.stopPropagation(); focusNode(issue.nodeId!); }}>
                    Go
                  </button>
                ) : null}
                {issue.fixable ? (
                  <button className="btn primary" onClick={(e) => { e.stopPropagation(); fixIssue(issue); }}>
                    Fix
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


