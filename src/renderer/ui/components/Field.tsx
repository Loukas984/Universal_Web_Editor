import React from "react";

export default function Field({
  label,
  badge,
  action,
  children,
}: {
  label: string;
  badge?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="fieldRow">
      <div className="fieldHeader">
        <label>{label}</label>
        <span className="fieldHeaderRight">
          {badge ? <span className="badge small">{badge}</span> : null}
          {action}
        </span>
      </div>
      {children}
    </div>
  );
}

