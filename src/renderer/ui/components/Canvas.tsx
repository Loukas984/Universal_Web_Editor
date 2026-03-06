import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "../../state/store";
import { renderBody } from "../../engine/renderToHtml";
import { renderCss } from "../../engine/renderToCss";
import type { PageSpec } from "../../model/types";

const deviceSizes: Record<string, { w: number; h: number }> = {
  mobile: { w: 390, h: 780 },
  tablet: { w: 820, h: 900 },
  desktop: { w: 1200, h: 900 },
};
const BASE_DOC = `<!doctype html><html><head><style id="uwe-style"></style></head><body></body></html>`;

export default function Canvas() {
  const spec = useStore((s) => s.spec);
  const device = useStore((s) => s.device);
  const setDevice = useStore((s) => s.setDevice);
  const selectedId = useStore((s) => s.selectedId);
  const select = useStore((s) => s.select);
  const spaceDown = useStore((s) => s.spaceDown);
  const moveNode = useStore((s) => s.moveNode);
  const moveNodeBy = useStore((s) => s.moveNodeBy);
  const updateNodeProps = useStore((s) => s.updateNodeProps);
  const deleteNode = useStore((s) => s.deleteNode);
  const duplicateNode = useStore((s) => s.duplicateNode);
  const wrapNode = useStore((s) => s.wrapNode);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const clickHandlerRef = useRef<(e: MouseEvent) => void>();
  const pendingRef = useRef<{ css: string; body: string } | null>(null);
  const syncTimerRef = useRef<number | null>(null);
  const specRef = useRef<PageSpec | null>(null);
  const editingIdRef = useRef<string | null>(null);
  const editCleanupRef = useRef<(() => void) | null>(null);
  const dragIdRef = useRef<string | null>(null);
  const dragOverRef = useRef<string | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [panning, setPanning] = useState(false);
  const [showGuides, setShowGuides] = useState(false);
  const panStartRef = useRef({ x: 0, y: 0, startX: 0, startY: 0 });
  const [selectionRect, setSelectionRect] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
  } | null>(null);

  specRef.current = spec;

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    iframe.srcdoc = BASE_DOC;
  }, []);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    let handler: ((e: MouseEvent) => void) | undefined;

    const onLoad = () => {
      const docEl = iframe.contentDocument;
      if (!docEl) return;

      flushPending(docEl, pendingRef, editingIdRef);
      ensureWysiwygStyles(docEl);
      applyDraggableAttributes(docEl, specRef.current);
      handler = attachClickHandler(docEl, select, clickHandlerRef);
      attachDblClickHandler(docEl, specRef, editingIdRef, editCleanupRef, updateNodeProps);
      attachDragHandlers(docEl, specRef, dragIdRef, dragOverRef, moveNode);
      applySelection(docEl, selectedId);
    };

    iframe.addEventListener("load", onLoad);
    return () => {
      iframe.removeEventListener("load", onLoad);
      const docEl = iframe.contentDocument;
      if (docEl && handler) {
        docEl.removeEventListener("click", handler);
      }
    };
  }, [select, selectedId, updateNodeProps, moveNode]);

  useEffect(() => {
    const docEl = iframeRef.current?.contentDocument;
    if (!docEl) return;
    applySelection(docEl, selectedId);
  }, [selectedId]);

  useEffect(() => {
    if (!spec) return;
    const css = renderCss(spec);
    const body = renderBody(spec);
    pendingRef.current = { css, body };
    const iframe = iframeRef.current;
    const docEl = iframe?.contentDocument ?? null;
    if (syncTimerRef.current) {
      window.clearTimeout(syncTimerRef.current);
    }
    syncTimerRef.current = window.setTimeout(() => {
      if (!docEl) return;
      flushPending(docEl, pendingRef, editingIdRef);
      ensureWysiwygStyles(docEl);
      applyDraggableAttributes(docEl, specRef.current);
      attachClickHandler(docEl, select, clickHandlerRef);
      attachDblClickHandler(docEl, specRef, editingIdRef, editCleanupRef, updateNodeProps);
      attachDragHandlers(docEl, specRef, dragIdRef, dragOverRef, moveNode);
      applySelection(docEl, selectedId);
    }, 80);
  }, [spec, select, selectedId, updateNodeProps, moveNode]);

  const updateSelectionRect = useCallback(() => {
    const iframe = iframeRef.current;
    const docEl = iframe?.contentDocument ?? null;
    if (!spec || !iframe || !docEl || !selectedId || selectedId === spec.rootId) {
      setSelectionRect(null);
      return;
    }
    const hit = docEl.querySelector(`[data-uwe-id="${selectedId}"]`) as HTMLElement | null;
    if (!hit) {
      setSelectionRect(null);
      return;
    }
    const rect = hit.getBoundingClientRect();
    setSelectionRect({ x: rect.left, y: rect.top, w: rect.width, h: rect.height });
  }, [selectedId, spec]);

  useEffect(() => {
    updateSelectionRect();
  }, [spec, selectedId, device, updateSelectionRect]);

  useEffect(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    const onScroll = () => updateSelectionRect();
    win.addEventListener("scroll", onScroll);
    return () => win.removeEventListener("scroll", onScroll);
  }, [updateSelectionRect]);

  useEffect(() => {
    if (!spaceDown && panning) setPanning(false);
  }, [spaceDown, panning]);

  const size = deviceSizes[device];
  const guideLines = useMemo(() => {
    if (!spec) return [] as number[];
    const maxWidth = Math.min(spec.tokens.grid.maxWidth, size.w);
    const gutter = spec.tokens.grid.gutter;
    const left = Math.max(0, (size.w - maxWidth) / 2);
    const right = Math.min(size.w, left + maxWidth);
    const lines = [left, right];
    if (gutter > 0 && maxWidth > gutter * 2) {
      lines.push(left + gutter, right - gutter);
    }
    return lines;
  }, [spec, size.w]);

  const clampZoom = useCallback((value: number) => Math.min(2, Math.max(0.5, value)), []);
  const zoomIn = () => setZoom((z) => clampZoom(z + 0.1));
  const zoomOut = () => setZoom((z) => clampZoom(z - 0.1));
  const fitWidth = () => {
    const el = viewportRef.current;
    if (!el) return;
    const next = (el.clientWidth - 40) / size.w;
    setZoom(clampZoom(next));
    setPan({ x: 0, y: 0 });
  };
  const fitPage = () => {
    const el = viewportRef.current;
    if (!el) return;
    const next = (el.clientHeight - 40) / size.h;
    setZoom(clampZoom(next));
    setPan({ x: 0, y: 0 });
  };

  const onPanPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!spaceDown) return;
    setPanning(true);
    panStartRef.current = { startX: e.clientX, startY: e.clientY, x: pan.x, y: pan.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPanPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!panning) return;
    const dx = e.clientX - panStartRef.current.startX;
    const dy = e.clientY - panStartRef.current.startY;
    setPan({ x: panStartRef.current.x + dx, y: panStartRef.current.y + dy });
  };
  const onPanPointerUp = () => {
    setPanning(false);
  };

  return (
    <div className="canvasWrap">
      <div className="deviceBar">
        <div className="deviceGroup">
          <button className={"btn deviceBtn " + (device === "mobile" ? "active" : "")} onClick={() => setDevice("mobile")}>
            Mobile
          </button>
          <button className={"btn deviceBtn " + (device === "tablet" ? "active" : "")} onClick={() => setDevice("tablet")}>
            Tablet
          </button>
          <button className={"btn deviceBtn " + (device === "desktop" ? "active" : "")} onClick={() => setDevice("desktop")}>
            Desktop
          </button>
        </div>

        <div className="zoomGroup">
          <button className="btn" onClick={zoomOut}>Zoom -</button>
          <button className="btn zoomValue" onClick={() => setZoom(1)}>{Math.round(zoom * 100)}%</button>
          <button className="btn" onClick={zoomIn}>Zoom +</button>
          <button className="btn ghost" onClick={fitWidth}>Fit width</button>
          <button className="btn ghost" onClick={fitPage}>Fit page</button>
          <button className={`btn ghost ${showGuides ? "active" : ""}`} onClick={() => setShowGuides((v) => !v)}>
            Guides
          </button>
        </div>
      </div>

      <div className="iframeOuter" ref={viewportRef}>
        <div
          className="canvasStage"
          style={{
            width: size.w,
            height: size.h,
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          }}
        >
          <div
            className="canvasBackplate"
            style={{ width: size.w + 120, height: size.h + 120, left: -60, top: -60 }}
          />
          {showGuides ? (
            <div className="canvasGuides">
              {guideLines.map((x, i) => (
                <span key={`${x}-${i}`} className="canvasGuideLine" style={{ left: x }} />
              ))}
            </div>
          ) : null}
          <div className="iframeShell" style={{ width: size.w, height: size.h }}>
            <iframe ref={iframeRef} title="WYSIWYG Canvas" sandbox="allow-scripts allow-forms allow-same-origin"></iframe>
          </div>

          {selectionRect && selectedId && selectedId !== spec?.rootId ? (
            <div
              className="canvasToolbar"
              style={{
                left: selectionRect.x + selectionRect.w / 2,
                top: Math.max(selectionRect.y - 12, 8),
              }}
            >
              <button className="btn ghost" onClick={() => duplicateNode(selectedId)}>Dupliquer</button>
              <button className="btn ghost" onClick={() => moveNodeBy(selectedId, "up")}>↑</button>
              <button className="btn ghost" onClick={() => moveNodeBy(selectedId, "down")}>↓</button>
              <button className="btn ghost" onClick={() => wrapNode(selectedId)}>Wrap</button>
              <button className="btn danger" onClick={() => deleteNode(selectedId)}>Suppr</button>
            </div>
          ) : null}
        </div>

        <div
          className={`panOverlay ${spaceDown ? "active" : ""}`}
          onPointerDown={onPanPointerDown}
          onPointerMove={onPanPointerMove}
          onPointerUp={onPanPointerUp}
          onPointerLeave={onPanPointerUp}
        />
      </div>
    </div>
  );
}

function ensureWysiwygStyles(doc: Document) {
  if (doc.getElementById("uwe-wysiwyg-style")) return;
  const style = doc.createElement("style");
  style.id = "uwe-wysiwyg-style";
  style.textContent = `
    [data-uwe-id] { position: relative; }
    [data-uwe-id]:hover { outline: 1px dashed rgba(59,130,246,.6); outline-offset: 2px; cursor: pointer; }
    [data-uwe-selected="true"] { outline: 2px solid #3b82f6; outline-offset: 2px; }
    [data-uwe-drop="true"] { outline: 2px dashed rgba(59,130,246,.7); outline-offset: 2px; }
    [data-uwe-draggable="true"] { cursor: grab; }
    [data-uwe-editing="true"] { outline: 2px solid rgba(59,130,246,.8); outline-offset: 2px; cursor: text; }
  `;
  doc.head.appendChild(style);
}

function applyDraggableAttributes(doc: Document, spec: PageSpec | null) {
  const nodes = doc.querySelectorAll("[data-uwe-id]");
  nodes.forEach((el) => {
    const id = el.getAttribute("data-uwe-id");
    if (!id || !spec || id === spec.rootId) {
      el.removeAttribute("draggable");
      el.removeAttribute("data-uwe-draggable");
      return;
    }
    el.setAttribute("draggable", "true");
    el.setAttribute("data-uwe-draggable", "true");
  });
}

function attachClickHandler(
  doc: Document,
  select: (id: string) => void,
  ref: React.MutableRefObject<((e: MouseEvent) => void) | undefined>
) {
  if (ref.current) {
    doc.removeEventListener("click", ref.current);
  }
  const handler = (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    const hit = target.closest("[data-uwe-id]") as HTMLElement | null;
    if (!hit) return;
    e.preventDefault();
    e.stopPropagation();
    const id = hit.getAttribute("data-uwe-id");
    if (id) select(id);
  };
  ref.current = handler;
  doc.addEventListener("click", handler);
  return handler;
}

function attachDblClickHandler(
  doc: Document,
  specRef: React.MutableRefObject<PageSpec | null>,
  editingRef: React.MutableRefObject<string | null>,
  cleanupRef: React.MutableRefObject<(() => void) | null>,
  updateNodeProps: (id: string, patch: any) => void
) {
  if ((doc as any)._uweDblClickAttached) return;
  (doc as any)._uweDblClickAttached = true;

  doc.addEventListener("dblclick", (e) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    const hit = target.closest("[data-uwe-id]") as HTMLElement | null;
    if (!hit) return;
    const id = hit.getAttribute("data-uwe-id");
    if (!id) return;
    const spec = specRef.current;
    const node = spec?.nodes?.[id] as any;
    if (!node || node.type !== "text") return;

    e.preventDefault();
    e.stopPropagation();
    startInlineEdit(hit, id, node.props.text ?? "", editingRef, cleanupRef, updateNodeProps);
  });
}

function startInlineEdit(
  el: HTMLElement,
  nodeId: string,
  originalText: string,
  editingRef: React.MutableRefObject<string | null>,
  cleanupRef: React.MutableRefObject<(() => void) | null>,
  updateNodeProps: (id: string, patch: any) => void
) {
  if (cleanupRef.current) cleanupRef.current();
  editingRef.current = nodeId;
  el.setAttribute("contenteditable", "true");
  el.setAttribute("data-uwe-editing", "true");
  el.setAttribute("spellcheck", "false");
  el.focus();

  const onBlur = () => {
    finishInlineEdit(el, nodeId, editingRef, cleanupRef, updateNodeProps);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      el.textContent = originalText;
      finishInlineEdit(el, nodeId, editingRef, cleanupRef, updateNodeProps, false);
    }
  };

  el.addEventListener("blur", onBlur);
  el.addEventListener("keydown", onKeyDown);

  cleanupRef.current = () => {
    el.removeEventListener("blur", onBlur);
    el.removeEventListener("keydown", onKeyDown);
    el.removeAttribute("contenteditable");
    el.removeAttribute("data-uwe-editing");
  };
}

function finishInlineEdit(
  el: HTMLElement,
  nodeId: string,
  editingRef: React.MutableRefObject<string | null>,
  cleanupRef: React.MutableRefObject<(() => void) | null>,
  updateNodeProps: (id: string, patch: any) => void,
  commit = true
) {
  if (commit) {
    const text = el.textContent ?? "";
    updateNodeProps(nodeId, { text });
  }
  editingRef.current = null;
  if (cleanupRef.current) cleanupRef.current();
  cleanupRef.current = null;
}

function attachDragHandlers(
  doc: Document,
  specRef: React.MutableRefObject<PageSpec | null>,
  dragIdRef: React.MutableRefObject<string | null>,
  dragOverRef: React.MutableRefObject<string | null>,
  moveNode: (dragId: string, targetId: string, position: "before" | "after" | "inside") => void
) {
  if ((doc as any)._uweDragAttached) return;
  (doc as any)._uweDragAttached = true;

  doc.addEventListener("dragstart", (e) => {
    const target = e.target as HTMLElement | null;
    const hit = target?.closest("[data-uwe-id]") as HTMLElement | null;
    const id = hit?.getAttribute("data-uwe-id");
    const spec = specRef.current;
    if (!id || !spec || id === spec.rootId) return;
    if (hit?.getAttribute("data-uwe-editing") === "true") return;
    dragIdRef.current = id;
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", id);
    }
  });

  doc.addEventListener("dragover", (e) => {
    e.preventDefault();
    const target = e.target as HTMLElement | null;
    const hit = target?.closest("[data-uwe-id]") as HTMLElement | null;
    const id = hit?.getAttribute("data-uwe-id");
    const spec = specRef.current;
    const dragId = dragIdRef.current;
    if (!id || !spec || !dragId || id === dragId) return;
    if (dragOverRef.current && dragOverRef.current !== id) {
      const prev = doc.querySelector(`[data-uwe-id="${dragOverRef.current}"]`) as HTMLElement | null;
      if (prev) prev.removeAttribute("data-uwe-drop");
    }
    dragOverRef.current = id;
    hit?.setAttribute("data-uwe-drop", "true");
  });

  doc.addEventListener("dragleave", (e) => {
    const target = e.target as HTMLElement | null;
    const hit = target?.closest("[data-uwe-id]") as HTMLElement | null;
    if (!hit) return;
    hit.removeAttribute("data-uwe-drop");
  });

  doc.addEventListener("drop", (e) => {
    e.preventDefault();
    const dragId = dragIdRef.current;
    dragIdRef.current = null;
    const target = e.target as HTMLElement | null;
    const hit = target?.closest("[data-uwe-id]") as HTMLElement | null;
    const id = hit?.getAttribute("data-uwe-id");
    const spec = specRef.current;
    if (!dragId || !spec) return;

    if (dragOverRef.current) {
      const prev = doc.querySelector(`[data-uwe-id="${dragOverRef.current}"]`) as HTMLElement | null;
      if (prev) prev.removeAttribute("data-uwe-drop");
    }
    dragOverRef.current = null;

    const dropId = id ?? spec.rootId;
    const node = spec.nodes[dropId] as any;
    const containerTypes = new Set(["section", "columns", "form"]);
    const isContainer = containerTypes.has(node?.type);

    let position: "before" | "after" | "inside" = "before";
    if (isContainer && (e.shiftKey || dropId === spec.rootId)) {
      position = "inside";
    } else if (hit) {
      const rect = hit.getBoundingClientRect();
      const mid = rect.top + rect.height / 2;
      position = e.clientY < mid ? "before" : "after";
    } else {
      position = "inside";
    }

    moveNode(dragId, dropId, position);
  });
}

function flushPending(
  doc: Document,
  pendingRef: React.MutableRefObject<{ css: string; body: string } | null>,
  editingRef: React.MutableRefObject<string | null>
) {
  const pending = pendingRef.current;
  if (!pending) return;
  const styleEl = (doc.getElementById("uwe-style") as HTMLStyleElement | null) ?? doc.createElement("style");
  if (!styleEl.id) styleEl.id = "uwe-style";
  if (!styleEl.parentElement) doc.head.appendChild(styleEl);
  styleEl.textContent = pending.css;

  if (!editingRef.current) {
    pendingRef.current = null;
    doc.body.innerHTML = pending.body;
  }
}

function applySelection(doc: Document, selectedId: string | null) {
  const prev = doc.querySelectorAll("[data-uwe-selected]");
  prev.forEach((el) => el.removeAttribute("data-uwe-selected"));
  if (!selectedId) return;
  const hit = doc.querySelector(`[data-uwe-id="${selectedId}"]`) as HTMLElement | null;
  if (hit) hit.setAttribute("data-uwe-selected", "true");
}
