import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error("StyleMate frontend error:", error, info);
  }

  resetApp = () => {
    localStorage.removeItem("stylemate_user");
    localStorage.removeItem("stylemate_token");
    window.location.href = "/";
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 40, fontFamily: "Arial, sans-serif" }}>
          <h1>StyleMate AI could not load</h1>
          <p>This usually happens because old localhost data from a previous version is stored in the browser.</p>
          <button
            onClick={this.resetApp}
            style={{
              padding: "12px 18px",
              border: 0,
              borderRadius: 10,
              background: "#ff3f6c",
              color: "white",
              fontWeight: 800,
              cursor: "pointer"
            }}
          >
            Clear saved data and reload
          </button>
          <pre style={{ marginTop: 20, background: "#f7f7f7", padding: 16, borderRadius: 10, overflowX: "auto" }}>
            {String(this.state.error?.message || this.state.error || "")}
          </pre>
        </div>
      );
    }

    return this.props.children;
  }
}
