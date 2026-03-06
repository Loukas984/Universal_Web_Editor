import type { PageSpec } from "../model/types";

function px(v: any) {
  if (typeof v === "number") return `${v}px`;
  return String(v);
}

export function renderCss(spec: PageSpec) {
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

  const overrides: string[] = [];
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

function declarations(obj: Record<string, any>) {
  const out: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    // allow only safe CSS props mapped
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
        // ignore unknown keys (prevents injection via arbitrary css props)
        break;
    }
  }
  return out.join("");
}
