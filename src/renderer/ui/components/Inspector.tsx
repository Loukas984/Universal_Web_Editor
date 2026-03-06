import React, { useEffect, useMemo, useState } from "react";
import { useStore } from "../../state/store";
import type { AnyNode } from "../../model/types";
import Accordion from "./Accordion";
import Field from "./Field";
import IssuesPanel from "./IssuesPanel";
import { getIssues, issuesByNode } from "../../engine/validators/issues";

export default function Inspector() {
  const spec = useStore((s) => s.spec);
  const selectedId = useStore((s) => s.selectedId);
  const device = useStore((s) => s.device);
  const select = useStore((s) => s.select);
  const updateNodeProps = useStore((s) => s.updateNodeProps);
  const updateNodeStyle = useStore((s) => s.updateNodeStyle);
  const resetNodeStyle = useStore((s) => s.resetNodeStyle);
  const resetAllNodeStyles = useStore((s) => s.resetAllNodeStyles);
  const deleteNode = useStore((s) => s.deleteNode);
  const updateTokens = useStore((s) => s.updateTokens);
  const updateMeta = useStore((s) => s.updateMeta);

  const [open, setOpen] = useState({
    props: true,
    styles: true,
    tokens: false,
    seo: false,
    issues: false,
  });

  useEffect(() => {
    const onOpenIssues = () => setOpen((s) => ({ ...s, issues: true }));
    window.addEventListener("uwe-open-issues", onOpenIssues);
    return () => window.removeEventListener("uwe-open-issues", onOpenIssues);
  }, []);

  const node = useMemo(() => {
    if (!spec || !selectedId) return null;
    return spec.nodes[selectedId] as AnyNode | undefined;
  }, [spec, selectedId]);

  const issues = useMemo(() => (spec ? getIssues(spec) : []), [spec]);
  const issuesMap = useMemo(() => issuesByNode(issues), [issues]);

  if (!spec) {
    return (
      <div className="content">
        <div className="card">Créez ou ouvrez un projet pour démarrer.</div>
      </div>
    );
  }

  const badge = device === "mobile" ? "M" : device === "tablet" ? "T" : "D";
  const overrides = node ? spec.styles?.[node.id]?.[device] ?? {} : {};
  const hasOverride = (key: string) => Object.prototype.hasOwnProperty.call(overrides, key);

  const sectionKeys = {
    layout: ["maxWidth", "gap", "align"],
    spacing: ["padding", "paddingX", "paddingY"],
    typography: ["color", "textAlign", "fontSize", "fontWeight", "lineHeight"],
    background: ["background"],
    border: ["borderRadius", "borderColor", "borderWidth", "borderStyle"],
    shadow: ["boxShadow"],
  } as const;

  const headerType = node ? node.type : "—";
  const shortId = selectedId ? selectedId.slice(0, 6) : "—";

  return (
    <div className="content">
      <div className="inspectorHeader">
        <div>
          <div className="inspectorTitle">Propriétés</div>
          <div className="inspectorMeta">
            <span className="badge">{headerType}</span>
            <span className="inspectorId">{shortId}</span>
          </div>
        </div>
        <button className="btn ghost" onClick={() => select(spec.rootId)}>Root</button>
      </div>

      <Accordion
        title="Props"
        open={open.props}
        onToggle={() => setOpen((s) => ({ ...s, props: !s.props }))}
        badge={node ? node.type : "—"}
      >
        <div className="card">
          {node && node.id !== spec.rootId ? (
            <div className="inspectorActions">
              <button className="btn danger" onClick={() => deleteNode(node.id)}>Supprimer</button>
            </div>
          ) : null}
          {node ? (
            <NodeEditor node={node} onPatch={(p) => updateNodeProps(node.id, p)} />
          ) : (
            <div style={{ fontSize: 12, opacity: 0.7 }}>Aucune sélection.</div>
          )}
        </div>
      </Accordion>

      <Accordion
        title="Styles (overrides)"
        open={open.styles}
        onToggle={() => setOpen((s) => ({ ...s, styles: !s.styles }))}
        actions={node ? (
          <button className="btn ghost" onClick={() => resetAllNodeStyles(node.id)}>Reset section</button>
        ) : null}
      >
        {!node ? (
          <div className="card">Sélectionnez un élément pour éditer ses styles.</div>
        ) : (
          <div className="accordionGrid">
            <div className="subTitle">Layout</div>
            <div className="grid2">
              <Field
                label="Max width"
                badge={hasOverride("maxWidth") ? badge : undefined}
                action={
                  <button
                    type="button"
                    className="fieldReset"
                    onClick={() => resetNodeStyle(node.id, ["maxWidth"])}
                    aria-label="Reset Max width"
                    title="Reset Max width"
                  >
                    ↺
                  </button>
                }
              >
                <input
                  type="number"
                  value={overrides.maxWidth ?? ""}
                  onChange={(e) => updateNodeStyle(node.id, { maxWidth: Number(e.target.value) })}
                />
              </Field>
              <Field
                label="Gap"
                badge={hasOverride("gap") ? badge : undefined}
                action={
                  <button
                    type="button"
                    className="fieldReset"
                    onClick={() => resetNodeStyle(node.id, ["gap"])}
                    aria-label="Reset Gap"
                    title="Reset Gap"
                  >
                    ↺
                  </button>
                }
              >
                <input
                  type="number"
                  value={overrides.gap ?? ""}
                  onChange={(e) => updateNodeStyle(node.id, { gap: Number(e.target.value) })}
                />
              </Field>
              <Field
                label="Align"
                badge={hasOverride("align") ? badge : undefined}
                action={
                  <button
                    type="button"
                    className="fieldReset"
                    onClick={() => resetNodeStyle(node.id, ["align"])}
                    aria-label="Reset Align"
                    title="Reset Align"
                  >
                    ↺
                  </button>
                }
              >
                <select
                  value={overrides.align ?? "left"}
                  onChange={(e) => updateNodeStyle(node.id, { align: e.target.value })}
                >
                  <option value="left">left</option>
                  <option value="center">center</option>
                  <option value="right">right</option>
                </select>
              </Field>
            </div>
            <div className="subTitle">Spacing</div>
            <div className="grid2">
              <Field
                label="Padding"
                badge={hasOverride("padding") ? badge : undefined}
                action={
                  <button
                    type="button"
                    className="fieldReset"
                    onClick={() => resetNodeStyle(node.id, ["padding"])}
                    aria-label="Reset Padding"
                    title="Reset Padding"
                  >
                    ↺
                  </button>
                }
              >
                <input
                  type="number"
                  value={overrides.padding ?? ""}
                  onChange={(e) => updateNodeStyle(node.id, { padding: Number(e.target.value) })}
                />
              </Field>
              <Field
                label="Padding X"
                badge={hasOverride("paddingX") ? badge : undefined}
                action={
                  <button
                    type="button"
                    className="fieldReset"
                    onClick={() => resetNodeStyle(node.id, ["paddingX"])}
                    aria-label="Reset Padding X"
                    title="Reset Padding X"
                  >
                    ↺
                  </button>
                }
              >
                <input
                  type="number"
                  value={overrides.paddingX ?? ""}
                  onChange={(e) => updateNodeStyle(node.id, { paddingX: Number(e.target.value) })}
                />
              </Field>
              <Field
                label="Padding Y"
                badge={hasOverride("paddingY") ? badge : undefined}
                action={
                  <button
                    type="button"
                    className="fieldReset"
                    onClick={() => resetNodeStyle(node.id, ["paddingY"])}
                    aria-label="Reset Padding Y"
                    title="Reset Padding Y"
                  >
                    ↺
                  </button>
                }
              >
                <input
                  type="number"
                  value={overrides.paddingY ?? ""}
                  onChange={(e) => updateNodeStyle(node.id, { paddingY: Number(e.target.value) })}
                />
              </Field>
            </div>
            <div className="subTitle">Typography</div>
            <div className="grid2">
              <Field
                label="Color"
                badge={hasOverride("color") ? badge : undefined}
                action={
                  <button
                    type="button"
                    className="fieldReset"
                    onClick={() => resetNodeStyle(node.id, ["color"])}
                    aria-label="Reset Color"
                    title="Reset Color"
                  >
                    ↺
                  </button>
                }
              >
                <input
                  value={overrides.color ?? ""}
                  onChange={(e) => updateNodeStyle(node.id, { color: e.target.value })}
                />
              </Field>
              <Field
                label="Text align"
                badge={hasOverride("textAlign") ? badge : undefined}
                action={
                  <button
                    type="button"
                    className="fieldReset"
                    onClick={() => resetNodeStyle(node.id, ["textAlign"])}
                    aria-label="Reset Text align"
                    title="Reset Text align"
                  >
                    ↺
                  </button>
                }
              >
                <select
                  value={overrides.textAlign ?? "left"}
                  onChange={(e) => updateNodeStyle(node.id, { textAlign: e.target.value })}
                >
                  <option value="left">left</option>
                  <option value="center">center</option>
                  <option value="right">right</option>
                </select>
              </Field>
              <Field
                label="Font size"
                badge={hasOverride("fontSize") ? badge : undefined}
                action={
                  <button
                    type="button"
                    className="fieldReset"
                    onClick={() => resetNodeStyle(node.id, ["fontSize"])}
                    aria-label="Reset Font size"
                    title="Reset Font size"
                  >
                    ↺
                  </button>
                }
              >
                <input
                  type="number"
                  value={overrides.fontSize ?? ""}
                  onChange={(e) => updateNodeStyle(node.id, { fontSize: Number(e.target.value) })}
                />
              </Field>
              <Field
                label="Font weight"
                badge={hasOverride("fontWeight") ? badge : undefined}
                action={
                  <button
                    type="button"
                    className="fieldReset"
                    onClick={() => resetNodeStyle(node.id, ["fontWeight"])}
                    aria-label="Reset Font weight"
                    title="Reset Font weight"
                  >
                    ↺
                  </button>
                }
              >
                <input
                  type="number"
                  value={overrides.fontWeight ?? ""}
                  onChange={(e) => updateNodeStyle(node.id, { fontWeight: Number(e.target.value) })}
                />
              </Field>
              <Field
                label="Line height"
                badge={hasOverride("lineHeight") ? badge : undefined}
                action={
                  <button
                    type="button"
                    className="fieldReset"
                    onClick={() => resetNodeStyle(node.id, ["lineHeight"])}
                    aria-label="Reset Line height"
                    title="Reset Line height"
                  >
                    ↺
                  </button>
                }
              >
                <input
                  type="number"
                  step="0.1"
                  value={overrides.lineHeight ?? ""}
                  onChange={(e) => updateNodeStyle(node.id, { lineHeight: Number(e.target.value) })}
                />
              </Field>
            </div>
            <div className="subTitle">Background</div>
            <div className="grid2">
              <Field
                label="Background"
                badge={hasOverride("background") ? badge : undefined}
                action={
                  <button
                    type="button"
                    className="fieldReset"
                    onClick={() => resetNodeStyle(node.id, ["background"])}
                    aria-label="Reset Background"
                    title="Reset Background"
                  >
                    ↺
                  </button>
                }
              >
                <input
                  value={overrides.background ?? ""}
                  onChange={(e) => updateNodeStyle(node.id, { background: e.target.value })}
                />
              </Field>
            </div>
            <div className="subTitle">Border</div>
            <div className="grid2">
              <Field
                label="Radius"
                badge={hasOverride("borderRadius") ? badge : undefined}
                action={
                  <button
                    type="button"
                    className="fieldReset"
                    onClick={() => resetNodeStyle(node.id, ["borderRadius"])}
                    aria-label="Reset Radius"
                    title="Reset Radius"
                  >
                    ↺
                  </button>
                }
              >
                <input
                  type="number"
                  value={overrides.borderRadius ?? ""}
                  onChange={(e) => updateNodeStyle(node.id, { borderRadius: Number(e.target.value) })}
                />
              </Field>
              <Field
                label="Border color"
                badge={hasOverride("borderColor") ? badge : undefined}
                action={
                  <button
                    type="button"
                    className="fieldReset"
                    onClick={() => resetNodeStyle(node.id, ["borderColor"])}
                    aria-label="Reset Border color"
                    title="Reset Border color"
                  >
                    ↺
                  </button>
                }
              >
                <input
                  value={overrides.borderColor ?? ""}
                  onChange={(e) => updateNodeStyle(node.id, { borderColor: e.target.value })}
                />
              </Field>
              <Field
                label="Border width"
                badge={hasOverride("borderWidth") ? badge : undefined}
                action={
                  <button
                    type="button"
                    className="fieldReset"
                    onClick={() => resetNodeStyle(node.id, ["borderWidth"])}
                    aria-label="Reset Border width"
                    title="Reset Border width"
                  >
                    ↺
                  </button>
                }
              >
                <input
                  type="number"
                  value={overrides.borderWidth ?? ""}
                  onChange={(e) => updateNodeStyle(node.id, { borderWidth: Number(e.target.value) })}
                />
              </Field>
              <Field
                label="Border style"
                badge={hasOverride("borderStyle") ? badge : undefined}
                action={
                  <button
                    type="button"
                    className="fieldReset"
                    onClick={() => resetNodeStyle(node.id, ["borderStyle"])}
                    aria-label="Reset Border style"
                    title="Reset Border style"
                  >
                    ↺
                  </button>
                }
              >
                <select
                  value={overrides.borderStyle ?? "solid"}
                  onChange={(e) => updateNodeStyle(node.id, { borderStyle: e.target.value })}
                >
                  <option value="solid">solid</option>
                  <option value="dashed">dashed</option>
                  <option value="dotted">dotted</option>
                  <option value="none">none</option>
                </select>
              </Field>
            </div>
            <div className="subTitle">Shadow</div>
            <div className="grid2">
              <Field
                label="Box shadow"
                badge={hasOverride("boxShadow") ? badge : undefined}
                action={
                  <button
                    type="button"
                    className="fieldReset"
                    onClick={() => resetNodeStyle(node.id, ["boxShadow"])}
                    aria-label="Reset Box shadow"
                    title="Reset Box shadow"
                  >
                    ↺
                  </button>
                }
              >
                <input
                  value={overrides.boxShadow ?? ""}
                  onChange={(e) => updateNodeStyle(node.id, { boxShadow: e.target.value })}
                />
              </Field>
            </div>
          </div>
        )}
      </Accordion>

      <Accordion
        title="Tokens"
        open={open.tokens}
        onToggle={() => setOpen((s) => ({ ...s, tokens: !s.tokens }))}
      >
        <div className="grid2">
          <div className="field">
            <label>Couleur brand</label>
            <input
              value={spec.tokens.colors.brand}
              onChange={(e) => updateTokens({ colors: { ...spec.tokens.colors, brand: e.target.value } })}
            />
          </div>
          <div className="field">
            <label>Couleur brand2</label>
            <input
              value={spec.tokens.colors.brand2}
              onChange={(e) => updateTokens({ colors: { ...spec.tokens.colors, brand2: e.target.value } })}
            />
          </div>
          <div className="field">
            <label>Max width</label>
            <input
              type="number"
              value={spec.tokens.grid.maxWidth}
              onChange={(e) => updateTokens({ grid: { ...spec.tokens.grid, maxWidth: Number(e.target.value) } })}
            />
          </div>
          <div className="field">
            <label>Gutter</label>
            <input
              type="number"
              value={spec.tokens.grid.gutter}
              onChange={(e) => updateTokens({ grid: { ...spec.tokens.grid, gutter: Number(e.target.value) } })}
            />
          </div>
        </div>
      </Accordion>

      <Accordion
        title="SEO / Meta"
        open={open.seo}
        onToggle={() => setOpen((s) => ({ ...s, seo: !s.seo }))}
      >
        <div className="grid2">
          <div className="field" style={{ gridColumn: "1 / -1" }}>
            <label>Title</label>
            <input
              value={spec.meta.title}
              onChange={(e) => updateMeta({ title: e.target.value })}
            />
          </div>
          <div className="field" style={{ gridColumn: "1 / -1" }}>
            <label>Description</label>
            <textarea
              rows={3}
              value={spec.meta.description}
              onChange={(e) => updateMeta({ description: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Lang</label>
            <input
              value={spec.meta.lang}
              onChange={(e) => updateMeta({ lang: e.target.value })}
            />
          </div>
        </div>
      </Accordion>

      <Accordion
        title="Issues"
        open={open.issues}
        onToggle={() => setOpen((s) => ({ ...s, issues: !s.issues }))}
        badge={issues.length}
      >
        <div className="card" style={{ marginBottom: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontWeight: 750 }}>
              {issues.length === 0 ? "OK" : "À corriger"}{" "}
              <span style={{ fontSize: 12, opacity: 0.75 }}>({issues.length} issues)</span>
            </div>
            {node && issuesMap.get(node.id)?.length ? (
              <span className="badge issue">{issuesMap.get(node.id)!.length} sur sélection</span>
            ) : null}
          </div>
        </div>
        <IssuesPanel />
      </Accordion>
    </div>
  );
}

function NodeEditor({ node, onPatch }: { node: AnyNode; onPatch: (p: any) => void }) {
  switch (node.type) {
    case "text":
      return (
        <div style={{ marginTop: 12 }} className="grid2">
          <div className="field">
            <label>Tag</label>
            <select value={node.props.tag} onChange={(e) => onPatch({ tag: e.target.value })}>
              <option value="h1">h1</option>
              <option value="h2">h2</option>
              <option value="h3">h3</option>
              <option value="p">p</option>
              <option value="span">span</option>
            </select>
          </div>
          <div className="field">
            <label>Align</label>
            <select value={node.props.align ?? "left"} onChange={(e) => onPatch({ align: e.target.value })}>
              <option value="left">left</option>
              <option value="center">center</option>
              <option value="right">right</option>
            </select>
          </div>
          <div className="field" style={{ gridColumn: "1 / -1" }}>
            <label>Texte</label>
            <textarea rows={3} value={node.props.text} onChange={(e) => onPatch({ text: e.target.value })} />
          </div>
        </div>
      );
    case "button":
      return (
        <div style={{ marginTop: 12 }} className="grid2">
          <div className="field">
            <label>Label</label>
            <input value={node.props.label} onChange={(e) => onPatch({ label: e.target.value })} />
          </div>
          <div className="field">
            <label>Href</label>
            <input value={node.props.href ?? "#"} onChange={(e) => onPatch({ href: e.target.value })} />
          </div>
          <div className="field">
            <label>Variant</label>
            <select value={node.props.variant ?? "solid"} onChange={(e) => onPatch({ variant: e.target.value })}>
              <option value="solid">solid</option>
              <option value="outline">outline</option>
            </select>
          </div>
        </div>
      );
    case "image":
      return (
        <div style={{ marginTop: 12 }} className="grid2">
          <div className="field" style={{ gridColumn: "1 / -1" }}>
            <label>Importer</label>
            <button
              className="btn"
              type="button"
              onClick={async () => {
                if (typeof window === "undefined" || !(window as any).uwe) return;
                const file = await window.uwe.dialog_openFile({
                  title: "Choisir une image",
                  filters: [{ name: "Images", extensions: ["png", "jpg", "jpeg", "webp", "gif", "svg"] }],
                });
                if (!file) return;
                const dataUrl = await window.uwe.file_readDataUrl(file);
                const name = file.split(/[/\\]/).pop() ?? "image";
                onPatch({ src: dataUrl, alt: node.props.alt || name });
              }}
            >
              Importer une image locale
            </button>
          </div>
          <div className="field" style={{ gridColumn: "1 / -1" }}>
            <label>Src</label>
            <input value={node.props.src} onChange={(e) => onPatch({ src: e.target.value })} />
          </div>
          <div className="field" style={{ gridColumn: "1 / -1" }}>
            <label>Alt</label>
            <input value={node.props.alt} onChange={(e) => onPatch({ alt: e.target.value })} />
          </div>
          <div className="field">
            <label>Width</label>
            <input type="number" value={node.props.width ?? 800} onChange={(e) => onPatch({ width: Number(e.target.value) })} />
          </div>
          <div className="field">
            <label>Rounded</label>
            <select value={node.props.rounded ? "yes" : "no"} onChange={(e) => onPatch({ rounded: e.target.value === "yes" })}>
              <option value="yes">yes</option>
              <option value="no">no</option>
            </select>
          </div>
        </div>
      );
    case "card":
      return (
        <div style={{ marginTop: 12 }} className="grid2">
          <div className="field" style={{ gridColumn: "1 / -1" }}>
            <label>Titre</label>
            <input value={node.props.title} onChange={(e) => onPatch({ title: e.target.value })} />
          </div>
          <div className="field" style={{ gridColumn: "1 / -1" }}>
            <label>Body</label>
            <textarea rows={3} value={node.props.body} onChange={(e) => onPatch({ body: e.target.value })} />
          </div>
        </div>
      );
    case "columns":
      return (
        <div style={{ marginTop: 12 }} className="grid2">
          <div className="field">
            <label>Colonnes</label>
            <input
              type="number"
              value={node.props.columns}
              min={1}
              max={6}
              onChange={(e) => onPatch({ columns: Math.max(1, Math.min(6, Number(e.target.value))) })}
            />
          </div>
          <div className="field">
            <label>Gap</label>
            <input type="number" value={node.props.gap ?? 16} onChange={(e) => onPatch({ gap: Number(e.target.value) })} />
          </div>
        </div>
      );
    case "section":
      return (
        <div style={{ marginTop: 12 }} className="grid2">
          <div className="field">
            <label>ID HTML</label>
            <input value={node.props.id ?? ""} onChange={(e) => onPatch({ id: e.target.value })} />
          </div>
          <div className="field">
            <label>Background</label>
            <select value={node.props.background ?? "plain"} onChange={(e) => onPatch({ background: e.target.value })}>
              <option value="plain">plain</option>
              <option value="gradient">gradient</option>
            </select>
          </div>
          <div className="field">
            <label>PaddingY</label>
            <input type="number" value={node.props.paddingY ?? 44} onChange={(e) => onPatch({ paddingY: Number(e.target.value) })} />
          </div>
        </div>
      );
    case "form":
      return (
        <div style={{ marginTop: 12 }} className="grid2">
          <div className="field" style={{ gridColumn: "1 / -1" }}>
            <label>Label bouton</label>
            <input value={node.props.submitLabel} onChange={(e) => onPatch({ submitLabel: e.target.value })} />
          </div>
        </div>
      );
    case "input":
      return (
        <div style={{ marginTop: 12 }} className="grid2">
          <div className="field">
            <label>Label</label>
            <input value={node.props.label} onChange={(e) => onPatch({ label: e.target.value })} />
          </div>
          <div className="field">
            <label>Name</label>
            <input value={node.props.name} onChange={(e) => onPatch({ name: e.target.value })} />
          </div>
          <div className="field">
            <label>Kind</label>
            <select value={node.props.kind ?? "text"} onChange={(e) => onPatch({ kind: e.target.value })}>
              <option value="text">text</option>
              <option value="email">email</option>
            </select>
          </div>
          <div className="field">
            <label>Required</label>
            <select value={node.props.required ? "yes" : "no"} onChange={(e) => onPatch({ required: e.target.value === "yes" })}>
              <option value="no">no</option>
              <option value="yes">yes</option>
            </select>
          </div>
        </div>
      );
    default:
      return null;
  }
}

