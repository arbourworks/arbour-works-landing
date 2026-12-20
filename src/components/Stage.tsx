"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";

const StageCanvas = dynamic(() => import("@/three/StageCanvas"), { ssr: false });

/** Without WebGL the canvas cannot start. The page keeps its posters and carries on. */
class WithoutWebGL extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function Stage() {
  return (
    <WithoutWebGL>
      <StageCanvas />
    </WithoutWebGL>
  );
}
