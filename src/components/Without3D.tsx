"use client";

import { Component, type ReactNode } from "react";

/**
 * Keeps the page standing when the 3D cannot run: no WebGL, or the 3D code
 * failed to load. Whatever is inside is dropped, and the posters stay.
 */
export class Without3D extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
