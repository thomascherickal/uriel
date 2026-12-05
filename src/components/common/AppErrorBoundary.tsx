import React from 'react';

interface State { error: string | null; }

export class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(err: unknown): State {
    return { error: err instanceof Error ? err.message : String(err) };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ padding: 32, maxWidth: 620, margin: '48px auto', fontFamily: 'system-ui, sans-serif' }}>
        <h1 style={{ fontSize: '1.35rem', marginBottom: 8 }}>Uriel Recovery Mode</h1>
        <p style={{ opacity: 0.85, marginBottom: 14 }}>An unexpected error occurred while loading the workspace:</p>
        <pre style={{ padding: 12, borderRadius: 8, background: '#1a1f2e', color: '#f87171', overflowX: 'auto' }}>
          {this.state.error}
        </pre>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => { localStorage.clear(); window.location.reload(); }}
          style={{ marginTop: 14 }}
        >
          Clear Local Cache &amp; Restart 6-Phase Setup
        </button>
      </div>
    );
  }
}
