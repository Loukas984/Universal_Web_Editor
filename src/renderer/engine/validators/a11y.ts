import type { PageSpec } from "../../model/types";

export type ExportReport = {
  ok: boolean;
  warnings: { code: string; message: string; nodeId?: string }[];
  seo: { title: boolean; description: boolean; lang: boolean };
};

export function validateA11yAndSeo(spec: PageSpec): ExportReport {
  const warnings: ExportReport["warnings"] = [];

  // SEO baseline
  const seo = {
    title: !!spec.meta.title?.trim(),
    description: !!spec.meta.description?.trim(),
    lang: !!spec.meta.lang?.trim(),
  };

  if (!seo.title) warnings.push({ code: "SEO_TITLE_MISSING", message: "Meta title manquant." });
  if (!seo.description) warnings.push({ code: "SEO_DESCRIPTION_MISSING", message: "Meta description manquante." });
  if (!seo.lang) warnings.push({ code: "SEO_LANG_MISSING", message: "Langue (html lang) manquante." });

  // A11y baseline: images alt + form inputs labels
  for (const n of Object.values(spec.nodes)) {
    if (n.type === "image") {
      const alt = (n as any).props?.alt;
      if (!alt || !String(alt).trim()) warnings.push({ code: "A11Y_IMAGE_ALT", message: "Image sans alt.", nodeId: n.id });
    }
    if (n.type === "input") {
      const label = (n as any).props?.label;
      if (!label || !String(label).trim()) warnings.push({ code: "A11Y_INPUT_LABEL", message: "Champ sans label.", nodeId: n.id });
    }
  }

  return { ok: warnings.length === 0, warnings, seo };
}
