import React from "react";

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null, info: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    this.setState({ info });
    console.error("App crashed:", error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "#1b1320",
            color: "#ffb4b4",
            font: "13px/1.5 monospace",
            padding: 24,
            overflow: "auto",
            zIndex: 9999,
            whiteSpace: "pre-wrap",
          }}
        >
          <h1 style={{ color: "#ff6b6b", fontSize: 20 }}>
            💥 The app crashed while rendering
          </h1>
          <p style={{ color: "#fff" }}>{String(this.state.error)}</p>
          <details open style={{ marginTop: 16, color: "#bbb" }}>
            <summary>stack</summary>
            {this.state.error?.stack}
            {"\n\n"}
            {this.state.info?.componentStack}
          </details>
        </div>
      );
    }
    return this.props.children;
  }
}
