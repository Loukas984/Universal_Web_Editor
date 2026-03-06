import React from "react";

export default function Toast({ toast }: { toast: { title: string; desc?: string } }) {
  return (
    <div className="toast" role="status" aria-live="polite">
      <div className="t">{toast.title}</div>
      {toast.desc ? <div className="d">{toast.desc}</div> : null}
    </div>
  );
}
