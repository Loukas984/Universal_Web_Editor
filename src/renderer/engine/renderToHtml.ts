import type { PageSpec, AnyNode } from "../model/types";

export function renderHtml(spec: PageSpec) {
  const meta = spec.meta;
  const body = renderBody(spec);

  // Inline only minimal bootstrap; CSS/JS referenced as files.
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

export function renderBody(spec: PageSpec) {
  return renderNode(spec, spec.rootId);
}

function renderNode(spec: PageSpec, nodeId: string): string {
  const node = spec.nodes[nodeId] as AnyNode | undefined;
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
      const gap =
        typeof node.props.gap === "number" && Number.isFinite(node.props.gap)
          ? ` gap:${node.props.gap}px;`
          : "";
      const style = `style="grid-template-columns: repeat(${cols}, minmax(0, 1fr));${gap}"`;
      return `<div ${dataAttr} class="uwe-cols" ${style}>${children}</div>`;
    }
    case "text": {
      const tag = node.props.tag;
      const align = node.props.align ? ` uwe-align-${node.props.align}` : "";
      const cls =
        tag === "h1"
          ? "uwe-text uwe-h1"
          : tag === "h2"
            ? "uwe-text uwe-h2"
            : tag === "h3"
              ? "uwe-text uwe-h3"
              : "uwe-text uwe-body";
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

function escapeHtml(s: string) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
function escapeAttr(s: string) {
  return escapeHtml(String(s));
}
