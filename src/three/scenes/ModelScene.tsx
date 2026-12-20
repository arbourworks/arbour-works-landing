import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { onEnquiryMoment, readEnquiryMoment } from "@/lib/enquiryStage";
import { heightsIntoViewport, remap } from "@/lib/scroll";
import { Bench } from "../Bench";
import { Diorama } from "../Diorama";
import { enquiry } from "../dioramas";
import { useFrameProgress } from "../host";
import type { Model } from "../model";
import { Rig } from "../Rig";
import { useFollow } from "../useFollow";

type Staging = { model: Model; surface: "ink" | "page" };

/** One model on its own bench, eased towards whatever moment it is asked for. */
function ModelScene({ model, surface, moment }: Staging & { moment: () => number }) {
  const eased = useFollow(moment);

  return (
    <>
      <Rig envelope={model.envelope} shot={model.shot} />
      <Bench surface={surface} />
      <Diorama parts={model.parts} moment={eased} />
    </>
  );
}

/**
 * A model plays from when its frame is nearly half in view until the frame
 * has climbed a fifth of its height past fully in view. Even a frame near
 * the end of the page gets that far.
 */
const PLAY_FROM = 0.45;
const PLAY_TO = 1.2;

/** A model played by the scroll of the frame it is drawn in. */
export function ScrolledModel(staging: Staging) {
  const risen = useFrameProgress(heightsIntoViewport);
  return <ModelScene {...staging} moment={() => remap(risen(), PLAY_FROM, PLAY_TO)} />;
}

/** The enquiry letter, played by the visitor's progress through the form. */
export function EnquiryModel() {
  const invalidate = useThree((state) => state.invalidate);
  // Nothing scrolls when a step is answered, so the form's progress asks for the redraw.
  useEffect(() => onEnquiryMoment(() => invalidate()), [invalidate]);

  return <ModelScene model={enquiry} surface="ink" moment={readEnquiryMoment} />;
}
