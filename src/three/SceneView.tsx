"use client";

import { createPortal, type RootState, useFrame } from "@react-three/fiber";
import { type ReactNode, useId, useState } from "react";
import { PerspectiveCamera, Scene, Vector2, Vector4 } from "three";
import { shouldDrawPlate } from "@/lib/scroll";
import { SERVICE_MODELS, STANDALONE_MODELS } from "./dioramas";
import { HostContext } from "./host";
import type { Model } from "./model";
import { HeroScene } from "./scenes/HeroScene";
import { EnquiryModel, ScrolledModel } from "./scenes/ModelScene";
import { WorkScene } from "./scenes/WorkScene";
import { type SceneName, type Surface, SURFACE } from "./surface";
import { IntoCanvas } from "./tunnel";

type Draw = (surface: Surface) => ReactNode;

/**
 * Every scene on the page, by the name its plate asks for it with. A model is
 * played by the scroll of its frame, and a function draws a scene of its own.
 * Each is drawn on its plate's surface.
 */
const SCENES = {
  // The hero's sheets fill the frame, so it has no bench.
  hero: () => <HeroScene />,
  work: (surface) => <WorkScene surface={surface} />,
  process: STANDALONE_MODELS.process,
  studio: STANDALONE_MODELS.cards,
  invitation: STANDALONE_MODELS.letter,
  enquiry: (surface) => <EnquiryModel surface={surface} />,
  map: STANDALONE_MODELS.map,
  ...SERVICE_MODELS,
} satisfies Record<SceneName, Model | Draw>;

/** Runs once every scene has posed. A priority above zero also tells R3F that the scenes draw themselves. */
const AFTER_POSING = 1;

/** Reused for the renderer's answers on every draw. */
const buffer = new Vector2();
const viewport = new Vector4();

/**
 * Draws a scene into the corner of the WebGL canvas at the size of its plate,
 * then copies those pixels into the plate's own canvas. The copy is made
 * straight away, because the browser may clear the WebGL canvas once the frame is over.
 */
function drawOnPlate(state: RootState, plate: HTMLCanvasElement, picture: CanvasRenderingContext2D, box: DOMRect) {
  const { gl, scene, camera } = state;

  // The WebGL canvas only ever grows, and this is where. A CSS pixel to spare means rounding
  // to whole pixels never trims a scene.
  gl.getSize(buffer);
  if (buffer.x < box.width + 1 || buffer.y < box.height + 1) {
    gl.setSize(Math.max(buffer.x, box.width + 1), Math.max(buffer.y, box.height + 1), false);
  }

  // A plate can change shape without its scene rendering again, so the camera is checked on every draw.
  const aspect = box.width / box.height;
  if (camera instanceof PerspectiveCamera && camera.aspect !== aspect) {
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  }
  // The whole number of pixels nearest the plate's size, which leaves the browser the least to stretch.
  const ratio = gl.getPixelRatio();
  gl.setViewport(0, 0, Math.round(box.width * ratio) / ratio, Math.round(box.height * ratio) / ratio);
  gl.render(scene, camera);

  // three.js turns the viewport back into pixels itself, so it is asked which ones it drew.
  const { z: width, w: height } = gl.getCurrentViewport(viewport);
  // Resizing a canvas clears it, so it is resized only here, with its new picture ready.
  if (plate.width !== width || plate.height !== height) {
    plate.width = width;
    plate.height = height;
  }
  // The copy replaces what was there, clear pixels included. A scene on the page is clear around its shadows.
  picture.globalCompositeOperation = "copy";
  // WebGL counts rows from the bottom of its canvas, and a 2D canvas from the top.
  picture.drawImage(gl.domElement, 0, gl.domElement.height - height, width, height, 0, 0, width, height);
}

type OnPlate = { plate: HTMLCanvasElement };

function DrawnOnPlate({ plate }: OnPlate) {
  useFrame((state) => {
    const box = plate.getBoundingClientRect();
    const drawn = plate.hasAttribute("data-ready");
    if (!shouldDrawPlate(box, window.innerHeight, drawn)) return;

    // A lost context draws nothing, so keep the last picture or the poster.
    const picture = plate.getContext("2d");
    if (!picture || state.gl.getContext().isContextLost()) return;

    drawOnPlate(state, plate, picture, box);
    // Hide the poster in the same paint as the first picture, including on transparent scenes.
    if (!drawn) plate.setAttribute("data-ready", "");
  }, AFTER_POSING);

  return null;
}

/** One plate's scene inside the WebGL canvas, in a three.js scene of its own. */
function PlateScene({ plate, children }: OnPlate & { children: ReactNode }) {
  const [scene] = useState(() => new Scene());
  // The size the scene's camera starts from. Drawing keeps the camera's aspect on the plate's after that.
  const size = { width: plate.clientWidth, height: plate.clientHeight, top: 0, left: 0 };

  return createPortal(
    <>
      {children}
      <DrawnOnPlate plate={plate} />
    </>,
    scene,
    { size },
  );
}

type Props = { scene: SceneName };

/**
 * A plate's own canvas, and the scene drawn on it. The picture is in the
 * plate, so the browser moves it with the page however fast the page scrolls.
 */
export default function SceneView({ scene }: Props) {
  const [plate, setPlate] = useState<HTMLCanvasElement | null>(null);
  const id = useId();
  const entry = SCENES[scene];
  const surface = SURFACE[scene];

  return (
    <>
      <canvas ref={setPlate} className="peer pointer-events-none absolute inset-0 size-full" />
      {plate && (
        <IntoCanvas>
          <PlateScene key={id} plate={plate}>
            <HostContext value={plate}>
              {typeof entry === "function" ? entry(surface) : <ScrolledModel model={entry} surface={surface} />}
            </HostContext>
          </PlateScene>
        </IntoCanvas>
      )}
    </>
  );
}
