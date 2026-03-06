import React, { useEffect } from "react";
import { createPortal } from "react-dom";

type Side = "left" | "right";

export default function Drawer(props: {
  open: boolean;
  side: Side;
  title?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const { open, side, title, onClose, children } = props;

  useEffect(() => {
    if (!open) return;
    const on = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t) return;
      if (t.closest("[data-drawer-panel='true']")) return;
      onClose();
    };
    window.addEventListener("mousedown", on);
    return () => window.removeEventListener("mousedown", on);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="drawerOverlay" aria-hidden={!open}>
      <div className={`drawerPanel ${side}`} data-drawer-panel="true" role="dialog" aria-modal="true">
        <div className="drawerHeader">
          <div className="drawerTitle">{title || (side === "left" ? "Panel" : "Inspector")}</div>
          <button className="railBtn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <div className="drawerBody">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
