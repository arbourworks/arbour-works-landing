import { readProgress } from "@/lib/progress";
import { remap } from "@/lib/scroll";
import { Bench } from "../Bench";
import { Diorama } from "../Diorama";
import type { Model } from "../dioramas";
import { Rig } from "../Rig";
import { useFollow } from "../useFollow";

/** The stretch of a plate's trip through the viewport over which its model plays. */
const PLAY_FROM = 0.22;
const PLAY_TO = 0.6;

type Props = {
  model: Model;
  /** The plate whose scroll drives the model. */
  track: string;
  /** Strength of the shadow on the bench. Ink needs more than ivory. */
  shadow: number;
};

/** One model on its own bench, played by the scroll of the plate it sits in. */
export function ModelScene({ model, track, shadow }: Props) {
  const moment = useFollow(() => remap(readProgress(track), PLAY_FROM, PLAY_TO));

  return (
    <>
      <Rig envelope={model.envelope} shot={model.shot} />
      <Bench shadow={shadow} />
      <Diorama parts={model.parts} moment={moment} />
    </>
  );
}
