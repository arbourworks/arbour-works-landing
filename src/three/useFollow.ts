import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { MathUtils } from "three";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";

const FOLLOW_RATE = 9;
const SETTLED = 0.0005;
/** Longest step in seconds, so a frame after a pause does not jump. */
const MAX_STEP = 1 / 30;
/** Runs before the default frame callbacks, which read the followed value. */
const BEFORE_DRAW = -1;

/**
 * Follows a scroll-driven value with a short lag, so the steps of a mouse
 * wheel read as one movement. Keeps the canvas drawing until it has settled.
 * With reduced motion it reports the target itself.
 */
export function useFollow(target: () => number) {
  const reduced = usePrefersReducedMotion();
  const value = useRef<number>(null);

  useFrame((state, delta) => {
    const goal = target();
    const from = value.current ?? goal;
    const next = reduced ? goal : MathUtils.damp(from, goal, FOLLOW_RATE, Math.min(delta, MAX_STEP));
    value.current = Math.abs(goal - next) < SETTLED ? goal : next;
    if (value.current !== goal) state.invalidate();
  }, BEFORE_DRAW);

  return () => value.current ?? target();
}
