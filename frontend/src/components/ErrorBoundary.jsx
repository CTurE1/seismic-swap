import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-4 mb-4 text-center">
          <p className="text-zinc-500 text-sm">
            {this.props.fallback || "Component error"}
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}
