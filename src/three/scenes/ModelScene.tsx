import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { onEnquiryMoment, readEnquiryMoment } from "@/lib/enquiryStage";
import { Bench } from "../Bench";
import { Diorama } from "../Diorama";
import { STANDALONE_MODELS } from "../dioramas";
import { usePlateMoment } from "../host";
import type { Model } from "../model";
import { Rig } from "../Rig";
import type { Surface } from "../surface";
import { useFollow } from "../useFollow";

type Staging = { model: Model; surface: Surface };

type Playing = {
  moment: () => number;
  /** Where the moment holds when motion is reduced. Left out, it holds wherever it is asked for. */
  still?: (moment: number) => number;
};

/** One model on its own bench, eased towards whatever moment it is asked for. */
function ModelScene({ model, surface, moment, still }: Staging & Playing) {
  const eased = useFollow(moment, still);

  return (
    <>
      <Rig model={model} moment={eased} />
      <Bench surface={surface} />
      <Diorama parts={model.parts} moment={eased} />
    </>
  );
}

/**
 * A model played by the scroll. Pinned in a track with room to travel, it
 * plays as its frame travels down the track. Anywhere else it plays as the
 * page scrolls its frame past. With reduced motion it is either unplayed or
 * finished.
 */
export function ScrolledModel(staging: Staging) {
  return <ModelScene {...staging} moment={usePlateMoment()} still={Math.round} />;
}

/** The enquiry letter, played by the visitor's progress through the form. */
export function EnquiryModel({ surface }: { surface: Surface }) {
  const invalidate = useThree((state) => state.invalidate);
  // Nothing scrolls when a step is answered, so the form's progress asks for the redraw.
  useEffect(() => onEnquiryMoment(() => invalidate()), [invalidate]);

  return <ModelScene model={STANDALONE_MODELS.enquiry} surface={surface} moment={readEnquiryMoment} />;
}
