import React, { useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useStore } from "../state/store";
import ProjectSidebar from "./components/ProjectSidebar";
import ComponentLibrary from "./components/ComponentLibrary";
import StructureTree from "./components/StructureTree";
import Canvas from "./components/Canvas";
import Inspector from "./components/Inspector";
import Toast from "./components/Toast";
import CommandBar from "./components/CommandBar";
import useShortcuts from "./hooks/useShortcuts";
import LeftRail from "./components/LeftRail";
import Drawer from "./components/Drawer";

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export default function App() {
  const { t } = useTranslation();
  const toast = useStore((s) => s.toast);
  const init = useStore((s) => s.init);
  const ui = useStore((s) => s.ui);
  const setLeftWidth = useStore((s) => s.setLeftWidth);
  const setRightWidth = useStore((s) => s.setRightWidth);
  const closeDrawer = useStore((s) => s.closeDrawer);

  useShortcuts();

  useEffect(() => {
    init();
  }, [init]);

  const dragRef = useRef<{ side: "left" | "right"; startX: number; startW: number } | null>(null);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!dragRef.current) return;
      const dx = e.clientX - dragRef.current.startX;
      if (dragRef.current.side === "left") {
        setLeftWidth(clamp(dragRef.current.startW + dx, 220, 520));
      } else {
        setRightWidth(clamp(dragRef.current.startW - dx, 260, 560));
      }
    };
    const onUp = () => {
      dragRef.current = null;
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [setLeftWidth, setRightWidth]);

  const leftContent = useMemo(() => {
    if (ui.leftTab === "project") {
      return <ProjectSidebar />;
    }
    if (ui.leftTab === "structure") {
      return (
        <div className="content">
          <div className="sectionTitle">Structure</div>
          <StructureTree />
        </div>
      );
    }
    return (
      <div className="content">
        <div className="sectionTitle">{t("components")}</div>
        <ComponentLibrary />
      </div>
    );
  }, [ui.leftTab, t]);

  const showDockLeft = ui.mode === "standard" && ui.leftOpen;
  const showDockRight = ui.mode === "standard" && ui.rightOpen;

  const showDrawerLeft = ui.mode === "focus" && ui.drawer === "left";
  const showDrawerRight = ui.mode === "focus" && ui.drawer === "right";

  return (
    <div className="appRoot">
      <header className="appHeader">
        <CommandBar />
      </header>

      <div className={"workspaceV2" + (ui.mode === "focus" ? " focus" : "")}> 
        <LeftRail />

        {showDockLeft ? (
          <>
            <aside className="panel dock dockLeft" style={{ width: ui.leftWidth }}>
              {leftContent}
            </aside>
            <div
              className="splitHandle"
              role="separator"
              aria-label="Resize left panel"
              onMouseDown={(e) => {
                dragRef.current = { side: "left", startX: e.clientX, startW: ui.leftWidth };
              }}
            />
          </>
        ) : null}

        <main className="panel dock dockCenter">
          <Canvas />
        </main>

        {showDockRight ? (
          <>
            <div
              className="splitHandle"
              role="separator"
              aria-label="Resize right panel"
              onMouseDown={(e) => {
                dragRef.current = { side: "right", startX: e.clientX, startW: ui.rightWidth };
              }}
            />
            <aside className="panel dock dockRight" style={{ width: ui.rightWidth }}>
              <Inspector />
            </aside>
          </>
        ) : null}
      </div>

      <Drawer open={showDrawerLeft} side="left" title={ui.leftTab === "project" ? "Project" : ui.leftTab === "structure" ? "Structure" : "Components"} onClose={closeDrawer}>
        {leftContent}
      </Drawer>
      <Drawer open={showDrawerRight} side="right" title="Inspector" onClose={closeDrawer}>
        <Inspector />
      </Drawer>

      {toast ? <Toast toast={toast} /> : null}
    </div>
  );
}
