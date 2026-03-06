import React from "react";

export default function Accordion({
  title,
  open,
  onToggle,
  badge,
  actions,
  children,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="accordion">
      <button type="button" className="accordionHeader" onClick={onToggle}>
        <span className="accordionTitle">{title}</span>
        <span className="spacer" />
        {badge ? <span className="accordionBadge">{badge}</span> : null}
        {actions ? <span className="accordionActions">{actions}</span> : null}
				<span className={`accordionChevron ${open ? "open" : ""}`} aria-hidden="true">
					▾
				</span>
      </button>
      {open ? <div className="accordionBody">{children}</div> : null}
    </div>
  );
}

