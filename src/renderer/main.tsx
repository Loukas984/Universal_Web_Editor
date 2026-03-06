import React from "react";
import ReactDOM from "react-dom/client";
import "./ui/styles.css";

class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("App crashed", error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="fatalScreen">
          <div className="fatalCard">
            <div className="fatalTitle">Renderer error</div>
            <div className="fatalMsg">{this.state.error.message}</div>
            <pre className="fatalStack">{this.state.error.stack}</pre>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const rootEl = document.getElementById("root");
if (rootEl) rootEl.textContent = "Boot…";

(async () => {
  try {
    await import("./ui/i18n");
    const { default: App } = await import("./ui/App");

    ReactDOM.createRoot(rootEl!).render(
      <React.StrictMode>
        <AppErrorBoundary>
          <App />
        </AppErrorBoundary>
      </React.StrictMode>
    );
  } catch (err: any) {
    console.error("Boot error", err);
    if (rootEl) {
      const message = err?.message || String(err);
      const stack = err?.stack || "";
      rootEl.innerHTML = `
        <div class="fatalScreen">
          <div class="fatalCard">
            <div class="fatalTitle">Boot error</div>
            <div class="fatalMsg">${message}</div>
            <pre class="fatalStack">${stack}</pre>
          </div>
        </div>
      `;
    }
  }
})();
