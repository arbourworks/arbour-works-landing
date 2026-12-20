import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { MathUtils } from "three";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";

const FOLLOW_RATE = 9;
const SETTLED = 0.0005;
/** Longest step in seconds, so a frame after a pause does not jump. */
const MAX_STEP = 1 / 30;
/** Runs before the default frame callbacks, which read the followed values. */
const BEFORE_DRAW = -1;

/**
 * Follows scroll-driven values with a short lag, so the steps of a mouse
 * wheel read as one movement. Keeps the canvas drawing until every value has
 * settled. With reduced motion it reports the targets themselves.
 */
export function useFollowAll(targets: () => readonly number[]) {
  const reduced = usePrefersReducedMotion();
  const values = useRef<readonly number[]>(null);

  useFrame((state, delta) => {
    const goals = targets();
    const step = Math.min(delta, MAX_STEP);
    const followed = goals.map((goal, index) => {
      const from = values.current?.[index] ?? goal;
      const next = reduced ? goal : MathUtils.damp(from, goal, FOLLOW_RATE, step);
      return Math.abs(goal - next) < SETTLED ? goal : next;
    });
    values.current = followed;
    if (followed.some((value, index) => value !== goals[index])) state.invalidate();
  }, BEFORE_DRAW);

  return () => values.current ?? targets();
}

/** Follows one value. */
export function useFollow(target: () => number) {
  const followed = useFollowAll(() => [target()]);
  return () => followed()[0];
}
