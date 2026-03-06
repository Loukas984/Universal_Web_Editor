import React from "react";
import { useStore } from "../../state/store";

function Icon(props: { children: React.ReactNode }) {
  return <span className="railIcon" aria-hidden="true">{props.children}</span>;
}

export default function LeftRail() {
  const ui = useStore((s) => s.ui);
  const setLeftTab = useStore((s) => s.setLeftTab);
  const toggleLeftPanel = useStore((s) => s.toggleLeftPanel);
  const toggleRightPanel = useStore((s) => s.toggleRightPanel);
  const toggleFocus = useStore((s) => s.toggleFocus);
  const openDrawer = useStore((s) => s.openDrawer);

  const onLeftClick = () => {
    if (ui.mode === "focus") {
      openDrawer("left");
    } else {
      toggleLeftPanel();
    }
  };

  const onRightClick = () => {
    if (ui.mode === "focus") {
      openDrawer("right");
    } else {
      toggleRightPanel();
    }
  };

  return (
    <div className="leftRail">
      <div className="railGroup">
        <button
          className={"railBtn" + (ui.leftTab === "project" ? " active" : "")}
          title="Project"
          onClick={() => {
            setLeftTab("project");
            onLeftClick();
          }}
        >
          <Icon>◎</Icon>
        </button>
        <button
          className={"railBtn" + (ui.leftTab === "structure" ? " active" : "")}
          title="Structure"
          onClick={() => {
            setLeftTab("structure");
            onLeftClick();
          }}
        >
          <Icon>☰</Icon>
        </button>
        <button
          className={"railBtn" + (ui.leftTab === "components" ? " active" : "")}
          title="Components"
          onClick={() => {
            setLeftTab("components");
            onLeftClick();
          }}
        >
          <Icon>▦</Icon>
        </button>
      </div>

      <div className="railGroup railGroupBottom">
        <button className={"railBtn" + (ui.mode === "focus" ? " active" : "")} title="Focus (\\)" onClick={() => toggleFocus()}>
          <Icon>⤢</Icon>
        </button>
        <button className={"railBtn" + (ui.rightOpen ? "" : " muted")}
          title="Inspector (Ctrl/Cmd+I)"
          onClick={onRightClick}
        >
          <Icon>⚙</Icon>
        </button>
      </div>
    </div>
  );
}
