import { Component, type ErrorInfo, type ReactNode } from 'react';

type Props = { children: ReactNode };
type State = { error: Error | null };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
          <div className="max-w-lg rounded-xl border bg-white p-6 shadow-sm space-y-3">
            <h1 className="text-lg font-semibold text-red-600">Có lỗi khi tải ứng dụng</h1>
            <pre className="text-xs bg-slate-100 p-3 rounded overflow-auto whitespace-pre-wrap">
              {this.state.error.message}
            </pre>
            <button
              type="button"
              className="text-sm text-sky-600 underline"
              onClick={() => window.location.reload()}
            >
              Tải lại trang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
