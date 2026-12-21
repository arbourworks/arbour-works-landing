import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { MathUtils } from "three";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";

const FOLLOW_RATE = 9;
const SETTLED = 0.0005;
/** Longest step in seconds, so a frame after a pause does not jump. */
const MAX_STEP = 1 / 30;
/** Runs before the default frame callbacks, which read the followed values. */
const BEFORE_DRAW = -1;

/** Where a value holds when motion is reduced, given where it is headed. */
type Still = (goal: number) => number;
const whereItIsHeaded: Still = (goal) => goal;

/**
 * Follows scroll-driven values with a short lag, so the steps of a mouse
 * wheel read as one movement. Keeps the canvas drawing until every value has
 * settled. With reduced motion nothing eases: each value goes straight to
 * where `still` says it holds, which is its target unless told otherwise.
 * This is the one place the scenes take reduced motion from.
 */
export function useFollowAll(
  targets: () => readonly number[],
  still: Still = whereItIsHeaded,
  rate = FOLLOW_RATE,
) {
  const reduced = usePrefersReducedMotion();
  const values = useRef<readonly number[]>(null);
  const goalsNow = () => (reduced ? targets().map((goal) => still(goal)) : targets());

  // The setting can change mid-visit. Nothing else would ask for the frame that shows it.
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => invalidate(), [reduced, invalidate]);

  useFrame((state, delta) => {
    const goals = goalsNow();
    const step = Math.min(delta, MAX_STEP);
    const followed = goals.map((goal, index) => {
      const from = values.current?.[index] ?? goal;
      const next = reduced ? goal : MathUtils.damp(from, goal, rate, step);
      return Math.abs(goal - next) < SETTLED ? goal : next;
    });
    values.current = followed;
    if (followed.some((value, index) => value !== goals[index])) state.invalidate();
  }, BEFORE_DRAW);

  return () => values.current ?? goalsNow();
}

/** Follows one value. */
export function useFollow(target: () => number, still?: Still, rate?: number) {
  const followed = useFollowAll(() => [target()], still, rate);
  return () => followed()[0];
}
