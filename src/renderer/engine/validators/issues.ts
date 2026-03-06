import type { PageSpec } from "../../model/types";

export type IssueSeverity = "warning" | "error";

export type Issue = {
  code: string;
  message: string;
  severity: IssueSeverity;
  nodeId?: string;
  fixable?: "meta-lang" | "meta-title" | "image-alt";
};

export function getIssues(spec: PageSpec): Issue[] {
  const issues: Issue[] = [];

  if (!spec.meta.title?.trim()) {
    issues.push({
      code: "SEO_TITLE_MISSING",
      message: "Meta title manquant.",
      severity: "warning",
      fixable: "meta-title",
    });
  }
  if (!spec.meta.description?.trim()) {
    issues.push({
      code: "SEO_DESCRIPTION_MISSING",
      message: "Meta description manquante.",
      severity: "warning",
    });
  }
  if (!spec.meta.lang?.trim()) {
    issues.push({
      code: "SEO_LANG_MISSING",
      message: "Langue (html lang) manquante.",
      severity: "warning",
      fixable: "meta-lang",
    });
  }

  const seenIds = new Map<string, string>();
  for (const n of Object.values(spec.nodes) as any[]) {
    if (n.type === "section") {
      const id = n.props?.id;
      if (!id || !String(id).trim()) {
        issues.push({
          code: "HTML_SECTION_ID",
          message: "Section sans id HTML.",
          severity: "warning",
          nodeId: n.id,
        });
      } else if (seenIds.has(id)) {
        issues.push({
          code: "HTML_ID_DUPLICATE",
          message: `ID HTML dupliqué: ${id}.`,
          severity: "warning",
          nodeId: n.id,
        });
      } else {
        seenIds.set(id, n.id);
      }
    }

    if (n.type === "image") {
      const alt = n.props?.alt;
      if (!alt || !String(alt).trim()) {
        issues.push({
          code: "A11Y_IMAGE_ALT",
          message: "Image sans alt.",
          severity: "warning",
          nodeId: n.id,
          fixable: "image-alt",
        });
      }
    }

    if (n.type === "input") {
      const label = n.props?.label;
      if (!label || !String(label).trim()) {
        issues.push({
          code: "A11Y_INPUT_LABEL",
          message: "Champ sans label.",
          severity: "warning",
          nodeId: n.id,
        });
      }
    }

    if (n.type === "button") {
      const label = n.props?.label;
      if (!label || !String(label).trim()) {
        issues.push({
          code: "HTML_BUTTON_LABEL",
          message: "Bouton sans label.",
          severity: "warning",
          nodeId: n.id,
        });
      }
    }
  }

  return issues;
}

export function issuesByNode(issues: Issue[]) {
  const map = new Map<string, Issue[]>();
  issues.forEach((issue) => {
    if (!issue.nodeId) return;
    const list = map.get(issue.nodeId) ?? [];
    list.push(issue);
    map.set(issue.nodeId, list);
  });
  return map;
}

