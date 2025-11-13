// src/ErrorBoundary.js
import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, info: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // log to console and you can extend to send to analytics/backend
    console.error("Uncaught error in component tree:", error, info);
    this.setState({ info });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 24 }}>
          <h2>Something went wrong</h2>
          <p>We encountered an unexpected error. The application has caught it and will not crash your browser.</p>
          <details style={{ whiteSpace: "pre-wrap" }}>
            <summary>Show error details</summary>
            {String(this.state.error)}
            {this.state.info && ("\n\n" + (this.state.info.componentStack || ""))}
          </details>
          <div style={{ marginTop: 12 }}>
            <button onClick={() => window.location.reload()}>Reload app</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}