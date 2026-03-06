"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// src/main/main.ts
var import_electron4 = require("electron");
var import_node_path4 = __toESM(require("path"), 1);

// src/main/ipc.ts
var import_electron2 = require("electron");
var import_node_fs3 = __toESM(require("fs"), 1);
var import_node_path3 = __toESM(require("path"), 1);

// src/main/projectStore.ts
var import_electron = require("electron");
var import_node_fs = __toESM(require("fs"), 1);
var import_node_path = __toESM(require("path"), 1);
var import_node_crypto = __toESM(require("crypto"), 1);
var import_zod = require("zod");

// src/shared/id.ts
function makeId() {
  if (globalThis.crypto && typeof globalThis.crypto.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  return `id_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
}

// src/renderer/model/defaultProject.ts
var defaultTemplateId = "starter-hero";
function defaultTokens() {
  return {
    colors: {
      bg: "#f8fafc",
      surface: "#ffffff",
      text: "#0f172a",
      muted: "#475569",
      brand: "#3b82f6",
      brand2: "#22c55e"
    },
    typography: {
      fontFamily: '"Space Grotesk", "Satoshi", "Archivo", "Bahnschrift", "Segoe UI", sans-serif',
      h1: { size: 44, weight: 700, lineHeight: 1.1 },
      h2: { size: 28, weight: 650, lineHeight: 1.2 },
      body: { size: 16, weight: 450, lineHeight: 1.6 },
      small: { size: 13, weight: 450, lineHeight: 1.5 }
    },
    radius: { sm: 10, md: 14, lg: 18 },
    spacing: { xs: 6, sm: 10, md: 16, lg: 28, xl: 44 },
    grid: { maxWidth: 1120, gutter: 18 }
  };
}
function defaultProjectSpec(name, _templateId) {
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
  const spec = {
    schemaVersion: 1,
    meta: {
      name,
      lang: "fr",
      title: "Site export\xE9 \u2014 Universal Web Editor",
      description: "Page g\xE9n\xE9r\xE9e offline avec export HTML/CSS/JS propre."
    },
    tokens: defaultTokens(),
    rootId: root,
    nodes: {
      [root]: { id: root, type: "section", props: { id: "top", background: "gradient", paddingY: 44 }, children: [section1, section2, section3] },
      [section1]: { id: section1, type: "section", props: { id: "hero", background: "gradient", paddingY: 52 }, children: [cols] },
      [cols]: { id: cols, type: "columns", props: { columns: 1, gap: 18 }, children: [h1, p, btnRow] },
      [h1]: { id: h1, type: "text", props: { tag: "h1", text: "Cr\xE9ez des pages pro, offline, en minutes.", align: "center" } },
      [p]: { id: p, type: "text", props: { tag: "p", text: "\xC9diteur visuel + design system + export propre. Z\xE9ro d\xE9pendance cloud, contr\xF4le total des sources.", align: "center" } },
      [btnRow]: { id: btnRow, type: "columns", props: { columns: 2, gap: 12 }, children: [btn1, btn2] },
      [btn1]: { id: btn1, type: "button", props: { label: "Voir la d\xE9mo", href: "#features", variant: "solid", align: "center" } },
      [btn2]: { id: btn2, type: "button", props: { label: "T\xE9l\xE9charger", href: "#contact", variant: "outline", align: "center" } },
      [section2]: { id: section2, type: "section", props: { id: "features", background: "plain", paddingY: 44 }, children: [cols2] },
      [cols2]: { id: cols2, type: "columns", props: { columns: 3, gap: 16 }, children: [card1, card2, card3] },
      [card1]: { id: card1, type: "card", props: { title: "WYSIWYG fiable", body: "Canvas isol\xE9, rendu pixel-stable, preview responsive." } },
      [card2]: { id: card2, type: "card", props: { title: "Export propre", body: "HTML s\xE9mantique, CSS tokens + overrides, JS minimal." } },
      [card3]: { id: card3, type: "card", props: { title: "Offline natif", body: "Projets locaux, versioning, publication ZIP/dossier." } },
      [section3]: { id: section3, type: "section", props: { id: "contact", background: "plain", paddingY: 44 }, children: [form] },
      [form]: { id: form, type: "form", props: { submitLabel: "Envoyer" }, children: [input1, input2] },
      [input1]: { id: input1, type: "input", props: { label: "Email", name: "email", required: true, kind: "email" } },
      [input2]: { id: input2, type: "input", props: { label: "Message", name: "message", required: true, kind: "text" } }
    },
    styles: {
      [section1]: { base: { align: "center" } },
      [h1]: { base: { maxWidth: 820 } },
      [p]: { base: { maxWidth: 760 } }
    }
  };
  return spec;
}

// src/main/projectStore.ts
var ProjectMetaSchema = import_zod.z.object({
  id: import_zod.z.string(),
  name: import_zod.z.string(),
  createdAt: import_zod.z.string(),
  updatedAt: import_zod.z.string(),
  templateId: import_zod.z.string().optional()
});
function userProjectsDir() {
  const dir = import_node_path.default.join(import_electron.app.getPath("userData"), "projects");
  import_node_fs.default.mkdirSync(dir, { recursive: true });
  return dir;
}
function projectDir(id) {
  return import_node_path.default.join(userProjectsDir(), id);
}
function atomicWrite(filePath, data) {
  const tmp = filePath + ".tmp";
  import_node_fs.default.writeFileSync(tmp, data);
  import_node_fs.default.renameSync(tmp, filePath);
}
function listProjects() {
  const dir = userProjectsDir();
  const entries = import_node_fs.default.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory());
  const metas = [];
  for (const ent of entries) {
    const metaPath = import_node_path.default.join(dir, ent.name, "meta.json");
    if (!import_node_fs.default.existsSync(metaPath)) continue;
    try {
      const meta = ProjectMetaSchema.parse(JSON.parse(import_node_fs.default.readFileSync(metaPath, "utf-8")));
      metas.push(meta);
    } catch {
    }
  }
  metas.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return metas;
}
function createProject(name, templateId) {
  const id = import_node_crypto.default.randomUUID();
  const pdir = projectDir(id);
  import_node_fs.default.mkdirSync(pdir, { recursive: true });
  import_node_fs.default.mkdirSync(import_node_path.default.join(pdir, "versions"), { recursive: true });
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const meta = {
    id,
    name: name.trim() || "Nouveau projet",
    createdAt: now,
    updatedAt: now,
    templateId: templateId ?? defaultTemplateId
  };
  const spec = defaultProjectSpec(meta.name, meta.templateId);
  atomicWrite(import_node_path.default.join(pdir, "meta.json"), Buffer.from(JSON.stringify(meta, null, 2)));
  atomicWrite(import_node_path.default.join(pdir, "project.json"), Buffer.from(JSON.stringify(spec, null, 2)));
  snapshotProject(id, "init");
  return id;
}
function loadProject(id) {
  const pdir = projectDir(id);
  const metaPath = import_node_path.default.join(pdir, "meta.json");
  const projectPath = import_node_path.default.join(pdir, "project.json");
  if (!import_node_fs.default.existsSync(metaPath) || !import_node_fs.default.existsSync(projectPath)) {
    throw new Error("Projet introuvable");
  }
  const meta = ProjectMetaSchema.parse(JSON.parse(import_node_fs.default.readFileSync(metaPath, "utf-8")));
  const spec = JSON.parse(import_node_fs.default.readFileSync(projectPath, "utf-8"));
  return { meta, spec };
}
function saveProject(id, spec) {
  const pdir = projectDir(id);
  const metaPath = import_node_path.default.join(pdir, "meta.json");
  const projectPath = import_node_path.default.join(pdir, "project.json");
  const meta = ProjectMetaSchema.parse(JSON.parse(import_node_fs.default.readFileSync(metaPath, "utf-8")));
  meta.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  atomicWrite(projectPath, Buffer.from(JSON.stringify(spec, null, 2)));
  atomicWrite(metaPath, Buffer.from(JSON.stringify(meta, null, 2)));
}
function renameProject(id, name) {
  const pdir = projectDir(id);
  const metaPath = import_node_path.default.join(pdir, "meta.json");
  const meta = ProjectMetaSchema.parse(JSON.parse(import_node_fs.default.readFileSync(metaPath, "utf-8")));
  meta.name = name.trim() || meta.name;
  meta.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  atomicWrite(metaPath, Buffer.from(JSON.stringify(meta, null, 2)));
}
function deleteProject(id) {
  const pdir = projectDir(id);
  import_node_fs.default.rmSync(pdir, { recursive: true, force: true });
}
function snapshotProject(id, label) {
  const pdir = projectDir(id);
  const versionDir = import_node_path.default.join(pdir, "versions");
  import_node_fs.default.mkdirSync(versionDir, { recursive: true });
  const stamp = (/* @__PURE__ */ new Date()).toISOString().replace(/[:.]/g, "-");
  const safeLabel = (label ?? "snapshot").replace(/[^a-zA-Z0-9-_]/g, "_").slice(0, 40);
  const target = import_node_path.default.join(versionDir, `${stamp}_${safeLabel}.json`);
  const { meta, spec } = loadProject(id);
  const payload = { meta, spec };
  atomicWrite(target, Buffer.from(JSON.stringify(payload, null, 2)));
}

// src/main/exporter.ts
var import_node_fs2 = __toESM(require("fs"), 1);
var import_node_path2 = __toESM(require("path"), 1);
var import_node_crypto2 = __toESM(require("crypto"), 1);
var import_node_zlib = __toESM(require("zlib"), 1);

// src/renderer/engine/renderToHtml.ts
function renderHtml(spec) {
  const meta = spec.meta;
  const body = renderBody(spec);
  return `<!doctype html>
<html lang="${escapeHtml(meta.lang)}">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <title>${escapeHtml(meta.title)}</title>
  <meta name="description" content="${escapeHtml(meta.description)}"/>
  <meta name="robots" content="index,follow"/>
  <link rel="stylesheet" href="assets/styles.css"/>
</head>
<body>
  ${body}
  <script src="assets/runtime.js" defer></script>
</body>
</html>
`;
}
function renderBody(spec) {
  return renderNode(spec, spec.rootId);
}
function renderNode(spec, nodeId) {
  const node = spec.nodes[nodeId];
  if (!node) return "";
  const children = (node.children ?? []).map((cid) => renderNode(spec, cid)).join("");
  const dataAttr = `data-uwe-id="${node.id}"`;
  switch (node.type) {
    case "section": {
      const cls = node.props.background === "gradient" ? "uwe-section gradient" : "uwe-section plain";
      const idAttr = node.props.id ? ` id="${escapeHtml(node.props.id)}"` : "";
      const paddingY = typeof node.props.paddingY === "number" ? ` style="padding:${node.props.paddingY}px 0;"` : "";
      return `<section ${dataAttr}${idAttr} class="${cls}"${paddingY}><div class="uwe-container">${children}</div></section>`;
    }
    case "columns": {
      const cols = Math.max(1, Math.min(6, node.props.columns ?? 1));
      const gap = typeof node.props.gap === "number" && Number.isFinite(node.props.gap) ? ` gap:${node.props.gap}px;` : "";
      const style = `style="grid-template-columns: repeat(${cols}, minmax(0, 1fr));${gap}"`;
      return `<div ${dataAttr} class="uwe-cols" ${style}>${children}</div>`;
    }
    case "text": {
      const tag = node.props.tag;
      const align = node.props.align ? ` uwe-align-${node.props.align}` : "";
      const cls = tag === "h1" ? "uwe-text uwe-h1" : tag === "h2" ? "uwe-text uwe-h2" : tag === "h3" ? "uwe-text uwe-h3" : "uwe-text uwe-body";
      return `<${tag} ${dataAttr} class="${cls}${align}">${escapeHtml(node.props.text)}</${tag}>`;
    }
    case "button": {
      const v = node.props.variant === "outline" ? "outline" : "solid";
      const href = node.props.href ?? "#";
      const align = node.props.align ? ` uwe-align-${node.props.align}` : "";
      return `<div ${dataAttr} class="${align.trim()}"><a class="uwe-btn ${v}" href="${escapeAttr(href)}">${escapeHtml(node.props.label)}</a></div>`;
    }
    case "image": {
      const width = node.props.width ? ` width="${node.props.width}"` : "";
      const cls = node.props.rounded ? ` style="border-radius: var(--uwe-radius-lg);"` : "";
      return `<img ${dataAttr} src="${escapeAttr(node.props.src)}" alt="${escapeAttr(node.props.alt)}"${width}${cls}/>`;
    }
    case "card": {
      return `<article ${dataAttr} class="uwe-card">
  <h3 class="uwe-text uwe-h2" style="font-size:18px;margin:0 0 8px">${escapeHtml(node.props.title)}</h3>
  <p class="uwe-text uwe-body uwe-muted" style="margin:0">${escapeHtml(node.props.body)}</p>
</article>`;
    }
    case "form": {
      return `<form ${dataAttr} class="uwe-form" data-uwe-form="true" novalidate>
        ${children}
        <button class="uwe-btn solid" type="submit">${escapeHtml(node.props.submitLabel ?? "Envoyer")}</button>
      </form>`;
    }
    case "input": {
      const kind = node.props.kind === "email" ? "email" : "text";
      const required = node.props.required ? " required" : "";
      const inputId = `uwe-input-${node.id}`;
      return `<div ${dataAttr} class="uwe-field">
        <label for="${inputId}">${escapeHtml(node.props.label)}</label>
        <input id="${inputId}" type="${kind}" name="${escapeAttr(node.props.name)}"${required}/>
      </div>`;
    }
    default:
      return children;
  }
}
function escapeHtml(s) {
  return String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
}
function escapeAttr(s) {
  return escapeHtml(String(s));
}

// src/renderer/engine/renderToCss.ts
function px(v) {
  if (typeof v === "number") return `${v}px`;
  return String(v);
}
function renderCss(spec) {
  const t = spec.tokens;
  const h3Size = Math.round(t.typography.h2.size * 0.82);
  const h3Weight = Math.round(t.typography.h2.weight * 0.92);
  const base = `
:root{
  --uwe-bg:${t.colors.bg};
  --uwe-surface:${t.colors.surface};
  --uwe-text:${t.colors.text};
  --uwe-muted:${t.colors.muted};
  --uwe-brand:${t.colors.brand};
  --uwe-brand2:${t.colors.brand2};
  --uwe-font:${t.typography.fontFamily};
  --uwe-radius-sm:${t.radius.sm}px;
  --uwe-radius-md:${t.radius.md}px;
  --uwe-radius-lg:${t.radius.lg}px;
  --uwe-space-xs:${t.spacing.xs}px;
  --uwe-space-sm:${t.spacing.sm}px;
  --uwe-space-md:${t.spacing.md}px;
  --uwe-space-lg:${t.spacing.lg}px;
  --uwe-space-xl:${t.spacing.xl}px;
  --uwe-max:${t.grid.maxWidth}px;
  --uwe-gutter:${t.grid.gutter}px;
}
*{box-sizing:border-box}
html,body{height:100%}
body{margin:0;font-family:var(--uwe-font);color:var(--uwe-text);background:var(--uwe-bg)}
a{color:inherit}
.uwe-container{max-width:var(--uwe-max);margin:0 auto;padding:0 var(--uwe-gutter)}
.uwe-section{padding: var(--uwe-space-xl) 0}
.uwe-section.plain{background:var(--uwe-bg)}
.uwe-section.gradient{background: radial-gradient(1200px 700px at 50% 0%, color-mix(in srgb, var(--uwe-brand) 28%, transparent), transparent 60%),
  radial-gradient(1200px 700px at 20% 90%, color-mix(in srgb, var(--uwe-brand2) 22%, transparent), transparent 60%),
  linear-gradient(180deg, color-mix(in srgb, var(--uwe-bg) 86%, #000), var(--uwe-bg));
}
.uwe-cols{display:grid;gap:var(--uwe-space-md)}
.uwe-text{margin:0}
.uwe-muted{color:var(--uwe-muted)}
.uwe-h1{font-size:${t.typography.h1.size}px;font-weight:${t.typography.h1.weight};line-height:${t.typography.h1.lineHeight};letter-spacing:-.02em}
.uwe-h2{font-size:${t.typography.h2.size}px;font-weight:${t.typography.h2.weight};line-height:${t.typography.h2.lineHeight};letter-spacing:-.015em}
.uwe-h3{font-size:${h3Size}px;font-weight:${h3Weight};line-height:${t.typography.h2.lineHeight};letter-spacing:-.01em}
.uwe-body{font-size:${t.typography.body.size}px;font-weight:${t.typography.body.weight};line-height:${t.typography.body.lineHeight}}
.uwe-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:12px 14px;border-radius:999px;text-decoration:none;border:1px solid transparent;cursor:pointer}
.uwe-btn.solid{background: color-mix(in srgb, var(--uwe-brand) 22%, transparent);border-color: color-mix(in srgb, var(--uwe-brand) 45%, transparent)}
.uwe-btn.outline{background: transparent;border-color: color-mix(in srgb, var(--uwe-text) 16%, transparent)}
.uwe-card{border:1px solid color-mix(in srgb, var(--uwe-text) 10%, transparent);background: color-mix(in srgb, var(--uwe-surface) 55%, transparent);border-radius: var(--uwe-radius-lg);padding: 16px}
.uwe-form{display:grid;gap:12px;max-width:560px;margin:0 auto}
.uwe-field{display:grid;gap:6px}
.uwe-field label{font-size:13px;color:var(--uwe-muted)}
.uwe-field input{padding:12px;border-radius:12px;border:1px solid color-mix(in srgb, var(--uwe-text) 14%, transparent);background: color-mix(in srgb, var(--uwe-bg) 85%, #000);color:var(--uwe-text)}
.uwe-align-center{text-align:center}
.uwe-align-left{text-align:left}
.uwe-align-right{text-align:right}
@media (max-width: 920px){
  .uwe-h1{font-size:${Math.round(t.typography.h1.size * 0.78)}px}
}
@media (prefers-reduced-motion: reduce){
  *{scroll-behavior:auto !important}
}
`;
  const overrides = [];
  for (const [nodeId, rs] of Object.entries(spec.styles ?? {})) {
    const baseDecl = rs.base ? declarations(rs.base) : "";
    if (baseDecl) overrides.push(`[data-uwe-id="${nodeId}"]{${baseDecl}}`);
    const mobileDecl = rs.mobile ? declarations(rs.mobile) : "";
    const tabletDecl = rs.tablet ? declarations(rs.tablet) : "";
    const desktopDecl = rs.desktop ? declarations(rs.desktop) : "";
    if (mobileDecl) overrides.push(`@media (max-width: 520px){[data-uwe-id="${nodeId}"]{${mobileDecl}}}`);
    if (tabletDecl) overrides.push(`@media (min-width: 521px) and (max-width: 920px){[data-uwe-id="${nodeId}"]{${tabletDecl}}}`);
    if (desktopDecl) overrides.push(`@media (min-width: 921px){[data-uwe-id="${nodeId}"]{${desktopDecl}}}`);
  }
  return (base + "\n" + overrides.join("\n")).trim() + "\n";
}
function declarations(obj) {
  const out = [];
  for (const [k, v] of Object.entries(obj)) {
    if (v === void 0 || v === null) continue;
    switch (k) {
      case "maxWidth":
        out.push(`max-width:${px(v)};margin-left:auto;margin-right:auto;`);
        break;
      case "padding":
        out.push(`padding:${px(v)};`);
        break;
      case "paddingY":
        out.push(`padding-top:${px(v)};padding-bottom:${px(v)};`);
        break;
      case "paddingX":
        out.push(`padding-left:${px(v)};padding-right:${px(v)};`);
        break;
      case "borderRadius":
        out.push(`border-radius:${px(v)};`);
        break;
      case "background":
        out.push(`background:${String(v)};`);
        break;
      case "color":
        out.push(`color:${String(v)};`);
        break;
      case "fontSize":
        out.push(`font-size:${px(v)};`);
        break;
      case "fontWeight":
        out.push(`font-weight:${String(v)};`);
        break;
      case "lineHeight":
        out.push(`line-height:${String(v)};`);
        break;
      case "letterSpacing":
        out.push(`letter-spacing:${px(v)};`);
        break;
      case "textAlign":
      case "align":
        out.push(`text-align:${String(v)};`);
        break;
      case "gap":
        out.push(`gap:${px(v)};`);
        break;
      case "border":
        out.push(`border:${String(v)};`);
        break;
      case "borderColor":
        out.push(`border-color:${String(v)};`);
        break;
      case "borderWidth":
        out.push(`border-width:${px(v)};`);
        break;
      case "borderStyle":
        out.push(`border-style:${String(v)};`);
        break;
      case "boxShadow":
        out.push(`box-shadow:${String(v)};`);
        break;
      default:
        break;
    }
  }
  return out.join("");
}

// src/renderer/engine/validators/a11y.ts
function validateA11yAndSeo(spec) {
  const warnings = [];
  const seo = {
    title: !!spec.meta.title?.trim(),
    description: !!spec.meta.description?.trim(),
    lang: !!spec.meta.lang?.trim()
  };
  if (!seo.title) warnings.push({ code: "SEO_TITLE_MISSING", message: "Meta title manquant." });
  if (!seo.description) warnings.push({ code: "SEO_DESCRIPTION_MISSING", message: "Meta description manquante." });
  if (!seo.lang) warnings.push({ code: "SEO_LANG_MISSING", message: "Langue (html lang) manquante." });
  for (const n of Object.values(spec.nodes)) {
    if (n.type === "image") {
      const alt = n.props?.alt;
      if (!alt || !String(alt).trim()) warnings.push({ code: "A11Y_IMAGE_ALT", message: "Image sans alt.", nodeId: n.id });
    }
    if (n.type === "input") {
      const label = n.props?.label;
      if (!label || !String(label).trim()) warnings.push({ code: "A11Y_INPUT_LABEL", message: "Champ sans label.", nodeId: n.id });
    }
  }
  return { ok: warnings.length === 0, warnings, seo };
}

// src/main/exporter.ts
function ensureDir(p) {
  import_node_fs2.default.mkdirSync(p, { recursive: true });
}
function walkSize(dir) {
  let files = 0;
  let bytes = 0;
  for (const ent of import_node_fs2.default.readdirSync(dir, { withFileTypes: true })) {
    const p = import_node_path2.default.join(dir, ent.name);
    if (ent.isDirectory()) {
      const r = walkSize(p);
      files += r.files;
      bytes += r.bytes;
    } else {
      files += 1;
      bytes += import_node_fs2.default.statSync(p).size;
    }
  }
  return { files, bytes };
}
function writeFile(p, data) {
  ensureDir(import_node_path2.default.dirname(p));
  import_node_fs2.default.writeFileSync(p, data);
}
function copyDir(src, dst) {
  ensureDir(dst);
  for (const ent of import_node_fs2.default.readdirSync(src, { withFileTypes: true })) {
    const s = import_node_path2.default.join(src, ent.name);
    const d = import_node_path2.default.join(dst, ent.name);
    if (ent.isDirectory()) copyDir(s, d);
    else import_node_fs2.default.copyFileSync(s, d);
  }
}
function makeRobots() {
  return `User-agent: *
Allow: /
`;
}
function makeSitemap(baseUrl) {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${baseUrl}</loc><lastmod>${now}</lastmod></url>
</urlset>
`;
}
function runtimeJs() {
  return `(()=>{
  const prefersReduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
    const id = a.getAttribute('href'); if(!id||id==='#') return;
    const el = document.querySelector(id); if(!el) return; e.preventDefault();
    el.scrollIntoView({behavior: prefersReduce?'auto':'smooth', block:'start'});
  }));
  document.querySelectorAll('form[data-uwe-form="true"]').forEach(form=>{
    form.addEventListener('submit',e=>{
      const required = Array.from(form.querySelectorAll('[required]'));
      const invalid = required.filter(i=>!i.value || (i.type==='checkbox' && !i.checked));
      if(invalid.length){ e.preventDefault(); invalid[0].focus(); }
    });
  });
})();
`;
}
function zipFolderToFile(folderPath, zipPath) {
  const files = [];
  const collect = (dir, prefix = "") => {
    for (const ent of import_node_fs2.default.readdirSync(dir, { withFileTypes: true })) {
      const p = import_node_path2.default.join(dir, ent.name);
      const rel = import_node_path2.default.join(prefix, ent.name).replace(/\\/g, "/");
      if (ent.isDirectory()) collect(p, rel);
      else files.push({ rel, abs: p });
    }
  };
  collect(folderPath);
  const out = import_node_fs2.default.openSync(zipPath, "w");
  let offset = 0;
  const central = [];
  const writeBuf = (b) => {
    import_node_fs2.default.writeSync(out, b, 0, b.length, offset);
    offset += b.length;
  };
  for (const f of files) {
    const data = import_node_fs2.default.readFileSync(f.abs);
    const crc = crc32(data);
    const compressed = import_node_zlib.default.deflateRawSync(data);
    const useDeflate = compressed.length < data.length;
    const body = useDeflate ? compressed : data;
    const method = useDeflate ? 8 : 0;
    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(67324752, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0, 6);
    localHeader.writeUInt16LE(method, 8);
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(body.length, 18);
    localHeader.writeUInt32LE(data.length, 22);
    localHeader.writeUInt16LE(Buffer.byteLength(f.rel), 26);
    localHeader.writeUInt16LE(0, 28);
    const nameBuf = Buffer.from(f.rel, "utf-8");
    const localOffset = offset;
    writeBuf(localHeader);
    writeBuf(nameBuf);
    writeBuf(body);
    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(33639248, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0, 8);
    centralHeader.writeUInt16LE(method, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(body.length, 20);
    centralHeader.writeUInt32LE(data.length, 24);
    centralHeader.writeUInt16LE(Buffer.byteLength(f.rel), 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(localOffset, 42);
    central.push(Buffer.concat([centralHeader, nameBuf]));
  }
  const centralStart = offset;
  for (const c of central) writeBuf(c);
  const centralSize = offset - centralStart;
  const end = Buffer.alloc(22);
  end.writeUInt32LE(101010256, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(central.length, 8);
  end.writeUInt16LE(central.length, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(centralStart, 16);
  end.writeUInt16LE(0, 20);
  writeBuf(end);
  import_node_fs2.default.closeSync(out);
}
function crc32(buf) {
  const table = crcTable;
  let crc = 0 ^ -1;
  for (let i = 0; i < buf.length; i++) {
    crc = crc >>> 8 ^ table[(crc ^ buf[i]) & 255];
  }
  return (crc ^ -1) >>> 0;
}
var crcTable = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1;
    t[i] = c >>> 0;
  }
  return t;
})();
function exportProjectToTarget(spec, target) {
  const html = renderHtml(spec);
  const css = renderCss(spec);
  const report = validateA11yAndSeo(spec);
  const tmp = import_node_path2.default.join(process.cwd(), ".tmp-export", import_node_crypto2.default.randomUUID());
  import_node_fs2.default.rmSync(tmp, { recursive: true, force: true });
  ensureDir(tmp);
  writeFile(import_node_path2.default.join(tmp, "index.html"), html);
  writeFile(import_node_path2.default.join(tmp, "assets", "styles.css"), css);
  writeFile(import_node_path2.default.join(tmp, "assets", "runtime.js"), runtimeJs());
  writeFile(import_node_path2.default.join(tmp, "robots.txt"), makeRobots());
  writeFile(import_node_path2.default.join(tmp, "sitemap.xml"), makeSitemap("http://localhost/"));
  writeFile(import_node_path2.default.join(tmp, "report.json"), JSON.stringify(report, null, 2));
  const builtAssets = import_node_path2.default.join(process.resourcesPath ?? "", "assets");
  if (builtAssets && import_node_fs2.default.existsSync(builtAssets)) {
    copyDir(builtAssets, import_node_path2.default.join(tmp, "app-assets"));
  }
  if (target.kind === "folder") {
    import_node_fs2.default.rmSync(target.outputPath, { recursive: true, force: true });
    copyDir(tmp, target.outputPath);
    const r = walkSize(target.outputPath);
    import_node_fs2.default.rmSync(tmp, { recursive: true, force: true });
    return r;
  }
  if (target.kind === "zip") {
    ensureDir(import_node_path2.default.dirname(target.outputPath));
    zipFolderToFile(tmp, target.outputPath);
    const st = import_node_fs2.default.statSync(target.outputPath);
    import_node_fs2.default.rmSync(tmp, { recursive: true, force: true });
    return { files: 1, bytes: st.size };
  }
  throw new Error("ExportTarget invalide");
}

// src/main/ipc.ts
function registerIpcHandlers(win) {
  import_electron2.ipcMain.handle("projects:list", async () => listProjects().map((p) => ({ id: p.id, name: p.name, updatedAt: p.updatedAt })));
  import_electron2.ipcMain.handle("projects:create", async (_e, name, templateId) => createProject(name, templateId));
  import_electron2.ipcMain.handle("projects:load", async (_e, id) => loadProject(id));
  import_electron2.ipcMain.handle("projects:save", async (_e, id, spec) => saveProject(id, spec));
  import_electron2.ipcMain.handle("projects:rename", async (_e, id, name) => renameProject(id, name));
  import_electron2.ipcMain.handle("projects:delete", async (_e, id) => deleteProject(id));
  import_electron2.ipcMain.handle("projects:snapshot", async (_e, id, label) => snapshotProject(id, label));
  import_electron2.ipcMain.handle("dialog:pick", async (_e, pick) => {
    if (pick.kind === "folder") {
      const r2 = await import_electron2.dialog.showOpenDialog(win, { title: pick.title, properties: ["openDirectory", "createDirectory"] });
      return r2.canceled ? null : r2.filePaths[0] ?? null;
    }
    const r = await import_electron2.dialog.showSaveDialog(win, { title: pick.title, defaultPath: pick.defaultPath, filters: pick.filters });
    return r.canceled ? null : r.filePath ?? null;
  });
  import_electron2.ipcMain.handle("dialog:openFile", async (_e, pick) => {
    const r = await import_electron2.dialog.showOpenDialog(win, { title: pick.title, properties: ["openFile"], filters: pick.filters });
    return r.canceled ? null : r.filePaths[0] ?? null;
  });
  import_electron2.ipcMain.handle("file:readDataUrl", async (_e, filePath) => {
    if (!filePath) throw new Error("Chemin invalide");
    const st = import_node_fs3.default.statSync(filePath);
    const max = 12 * 1024 * 1024;
    if (st.size > max) throw new Error("Fichier trop volumineux (12 Mo max)");
    const buf = import_node_fs3.default.readFileSync(filePath);
    const ext = import_node_path3.default.extname(filePath).toLowerCase();
    const mime = ext === ".png" ? "image/png" : ext === ".jpg" || ext === ".jpeg" ? "image/jpeg" : ext === ".webp" ? "image/webp" : ext === ".gif" ? "image/gif" : ext === ".svg" ? "image/svg+xml" : "application/octet-stream";
    return `data:${mime};base64,${buf.toString("base64")}`;
  });
  import_electron2.ipcMain.handle("export:project", async (_e, id, target) => {
    const { spec } = loadProject(id);
    return exportProjectToTarget(spec, target);
  });
}

// src/main/security.ts
var import_electron3 = require("electron");
var devUrl = process.env.ELECTRON_RENDERER_URL;
var devOrigin = null;
if (devUrl) {
  try {
    devOrigin = new URL(devUrl).origin;
  } catch {
    devOrigin = null;
  }
}
function applySecurityHardening(win) {
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isAllowedExternal(url)) import_electron3.shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (!isAllowedInternal(url)) e.preventDefault();
  });
}
function isAllowedInternal(url) {
  if (url.startsWith("file://")) return true;
  if (devOrigin && url.startsWith(devOrigin)) return true;
  return false;
}
function isAllowedExternal(url) {
  try {
    const u = new URL(url);
    return ["https:", "mailto:"].includes(u.protocol);
  } catch {
    return false;
  }
}
function setAppSecurityDefaults() {
  import_electron3.app.commandLine.appendSwitch("disable-site-isolation-trials");
  import_electron3.app.on("web-contents-created", (_, contents) => {
    contents.on("will-attach-webview", (event) => {
      event.preventDefault();
    });
  });
}

// src/main/main.ts
var devUrl2 = process.env.ELECTRON_RENDERER_URL;
var isDev = !!devUrl2;
function makeCsp() {
  if (isDev && devUrl2) {
    let origin = devUrl2;
    let wsOrigin = devUrl2.replace(/^http/, "ws");
    try {
      const parsed = new URL(devUrl2);
      origin = parsed.origin;
      wsOrigin = parsed.origin.replace(/^http/, "ws");
    } catch {
    }
    return `default-src 'self' ${origin} ${wsOrigin}; img-src 'self' data: blob: https:; style-src 'self' 'unsafe-inline' ${origin}; script-src 'self' 'unsafe-inline' ${origin}; connect-src 'self' ${origin} ${wsOrigin};`;
  }
  return "default-src 'self'; img-src 'self' data: blob: https:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self';";
}
async function createWindow() {
  const win = new import_electron4.BrowserWindow({
    width: 1400,
    height: 900,
    backgroundColor: "#0b0f17",
    show: false,
    webPreferences: {
      preload: import_node_path4.default.join(__dirname, "../preload/index.cjs"),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webSecurity: true,
      devTools: isDev
    }
  });
  import_electron4.session.defaultSession.webRequest.onHeadersReceived((details, cb) => {
    cb({
      responseHeaders: {
        ...details.responseHeaders,
        "Content-Security-Policy": [makeCsp()],
        "Cross-Origin-Opener-Policy": ["same-origin"],
        "Cross-Origin-Embedder-Policy": ["unsafe-none"]
      }
    });
  });
  registerIpcHandlers(win);
  applySecurityHardening(win);
  win.once("ready-to-show", () => win.show());
  if (isDev && devUrl2) {
    await win.loadURL(devUrl2);
  } else {
    const indexPath = import_node_path4.default.join(import_electron4.app.getAppPath(), "dist-renderer", "index.html");
    await win.loadFile(indexPath);
  }
}
setAppSecurityDefaults();
import_electron4.app.whenReady().then(async () => {
  await createWindow();
  import_electron4.app.on("activate", async () => {
    if (import_electron4.BrowserWindow.getAllWindows().length === 0) await createWindow();
  });
});
import_electron4.app.on("window-all-closed", () => {
  if (process.platform !== "darwin") import_electron4.app.quit();
});
//# sourceMappingURL=main.cjs.map