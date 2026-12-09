'use client';

import { Component, type ReactNode } from 'react';

/** Keeps a rendering failure in a tool from taking the whole page down; saved entries are untouched. */
export class ToolErrorBoundary extends Component<{ title: string; body: string; reload: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="qp-card p-6 text-center">
        <p className="font-serif text-lg font-bold text-ink">{this.props.title}</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-2">{this.props.body}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-contrast)]"
        >
          {this.props.reload}
        </button>
      </div>
    );
  }
}
