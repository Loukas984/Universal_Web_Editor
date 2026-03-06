import { useEffect } from "react";
import { useStore } from "../../state/store";

export default function useShortcuts() {
  const save = useStore((s) => s.save);
  const undo = useStore((s) => s.undo);
  const redo = useStore((s) => s.redo);
  const toggleExportMenu = useStore((s) => s.toggleExportMenu);
  const setSpaceDown = useStore((s) => s.setSpaceDown);
  const toggleFocus = useStore((s) => s.toggleFocus);
  const toggleLeftPanel = useStore((s) => s.toggleLeftPanel);
  const toggleRightPanel = useStore((s) => s.toggleRightPanel);
  const closeDrawer = useStore((s) => s.closeDrawer);
  const ui = useStore((s) => s.ui);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "\\") {
        const target = e.target as HTMLElement | null;
        if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
        e.preventDefault();
        toggleFocus();
        return;
      }

      if (e.key === "Escape") {
        if (ui.mode === "focus" && ui.drawer !== "none") {
          e.preventDefault();
          closeDrawer();
          return;
        }
      }

      if (e.code === "Space") {
        const target = e.target as HTMLElement | null;
        if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
        e.preventDefault();
        setSpaceDown(true);
        return;
      }
      const isMac = navigator.platform.toLowerCase().includes("mac");
      const mod = isMac ? e.metaKey : e.ctrlKey;
      if (!mod) return;
      const key = e.key.toLowerCase();

      if (key === "b") {
        e.preventDefault();
        toggleLeftPanel();
        return;
      }

      if (key === "i") {
        e.preventDefault();
        toggleRightPanel();
        return;
      }

      if (key === "s") {
        e.preventDefault();
        save();
        return;
      }
      if (key === "z" && e.shiftKey) {
        e.preventDefault();
        redo();
        return;
      }
      if (key === "z") {
        e.preventDefault();
        undo();
        return;
      }
      if (key === "e") {
        e.preventDefault();
        toggleExportMenu();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      setSpaceDown(false);
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [save, undo, redo, toggleExportMenu, setSpaceDown, toggleFocus, toggleLeftPanel, toggleRightPanel, closeDrawer, ui.mode, ui.drawer]);
}

