import { makeId } from "../../shared/id";
import type { PageSpec, StyleTokenSet } from "./types";

export const defaultTemplateId = "starter-hero";

export function defaultTokens(): StyleTokenSet {
  return {
    colors: {
      bg: "#f8fafc",
      surface: "#ffffff",
      text: "#0f172a",
      muted: "#475569",
      brand: "#3b82f6",
      brand2: "#22c55e",
    },
    typography: {
      fontFamily: "\"Space Grotesk\", \"Satoshi\", \"Archivo\", \"Bahnschrift\", \"Segoe UI\", sans-serif",
      h1: { size: 44, weight: 700, lineHeight: 1.1 },
      h2: { size: 28, weight: 650, lineHeight: 1.2 },
      body: { size: 16, weight: 450, lineHeight: 1.6 },
      small: { size: 13, weight: 450, lineHeight: 1.5 },
    },
    radius: { sm: 10, md: 14, lg: 18 },
    spacing: { xs: 6, sm: 10, md: 16, lg: 28, xl: 44 },
    grid: { maxWidth: 1120, gutter: 18 },
  };
}

export function defaultProjectSpec(name: string, _templateId?: string): PageSpec {
  const root = makeId();
  const section1 = makeId();
  const cols = makeId();
  const h1 = makeId();
  const p = makeId();
  const btnRow = makeId();
  const btn1 = makeId();
  const btn2 = makeId();
  const section2 = makeId();
  const cols2 = makeId();
  const card1 = makeId();
  const card2 = makeId();
  const card3 = makeId();
  const section3 = makeId();
  const form = makeId();
  const input1 = makeId();
  const input2 = makeId();

  const spec: PageSpec = {
    schemaVersion: 1,
    meta: {
      name,
      lang: "fr",
      title: "Site exporté — Universal Web Editor",
      description: "Page générée offline avec export HTML/CSS/JS propre.",
    },
    tokens: defaultTokens(),
    rootId: root,
    nodes: {
      [root]: { id: root, type: "section", props: { id: "top", background: "gradient", paddingY: 44 }, children: [section1, section2, section3] },

      [section1]: { id: section1, type: "section", props: { id: "hero", background: "gradient", paddingY: 52 }, children: [cols] },
      [cols]: { id: cols, type: "columns", props: { columns: 1, gap: 18 }, children: [h1, p, btnRow] },
      [h1]: { id: h1, type: "text", props: { tag: "h1", text: "Créez des pages pro, offline, en minutes.", align: "center" } },
      [p]: { id: p, type: "text", props: { tag: "p", text: "Éditeur visuel + design system + export propre. Zéro dépendance cloud, contrôle total des sources.", align: "center" } },
      [btnRow]: { id: btnRow, type: "columns", props: { columns: 2, gap: 12 }, children: [btn1, btn2] },
      [btn1]: { id: btn1, type: "button", props: { label: "Voir la démo", href: "#features", variant: "solid", align: "center" } },
      [btn2]: { id: btn2, type: "button", props: { label: "Télécharger", href: "#contact", variant: "outline", align: "center" } },

      [section2]: { id: section2, type: "section", props: { id: "features", background: "plain", paddingY: 44 }, children: [cols2] },
      [cols2]: { id: cols2, type: "columns", props: { columns: 3, gap: 16 }, children: [card1, card2, card3] },
      [card1]: { id: card1, type: "card", props: { title: "WYSIWYG fiable", body: "Canvas isolé, rendu pixel-stable, preview responsive." } },
      [card2]: { id: card2, type: "card", props: { title: "Export propre", body: "HTML sémantique, CSS tokens + overrides, JS minimal." } },
      [card3]: { id: card3, type: "card", props: { title: "Offline natif", body: "Projets locaux, versioning, publication ZIP/dossier." } },

      [section3]: { id: section3, type: "section", props: { id: "contact", background: "plain", paddingY: 44 }, children: [form] },
      [form]: { id: form, type: "form", props: { submitLabel: "Envoyer" }, children: [input1, input2] },
      [input1]: { id: input1, type: "input", props: { label: "Email", name: "email", required: true, kind: "email" } },
      [input2]: { id: input2, type: "input", props: { label: "Message", name: "message", required: true, kind: "text" } },
    },
    styles: {
      [section1]: { base: { align: "center" } },
      [h1]: { base: { maxWidth: 820 } },
      [p]: { base: { maxWidth: 760 } },
    },
  };

  return spec;
}
