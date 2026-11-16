import { Component } from "react";

// Shows the real error on screen instead of a blank page
export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ padding: 32, fontFamily: "sans-serif" }}>
        <h2>Something went wrong</h2>
        <pre style={{ whiteSpace: "pre-wrap", color: "#b3342f" }}>{String(this.state.error.message)}</pre>
        <button onClick={() => { localStorage.clear(); window.location.href = "/login"; }}>
          Clear saved login and reload
        </button>
      </div>
    );
  }
}
