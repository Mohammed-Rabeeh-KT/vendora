import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  // Update state so the next render shows the fallback UI
  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error.message };
  }

  // Log error details for debugging
  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: "" });
    window.location.href = "/";
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="center-box">
          <h2>Something went wrong in Vendora</h2>
          <p className="muted">{this.state.errorMessage}</p>
          <button className="btn-primary" onClick={this.handleReset}>
            Reload Marketplace
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
