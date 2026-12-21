import { CanvasTexture, Color, MeshStandardMaterial, RepeatWrapping } from "three";

/**
 * Brand colours, read from the CSS tokens in globals.css so the 3D scenes and
 * the page can never disagree.
 */
const tokens = getComputedStyle(document.documentElement);

const brandColour = (name: string) => {
  const value = tokens.getPropertyValue(`--color-${name}`).trim();
  if (!value) throw new Error(`Missing brand colour token --color-${name}`);
  return value;
};

const TOOTH_SIZE = 256;
const TOOTH_REPEATS_PER_UNIT = 2.5;

/** Small deterministic generator, so the paper looks the same on every visit. */
function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

/** A tileable grey noise field used as the bump of uncoated paper. */
function paperTooth() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = TOOTH_SIZE;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("2D canvas is unavailable");

  const random = seededRandom(7);
  const image = context.createImageData(TOOTH_SIZE, TOOTH_SIZE);
  for (let i = 0; i < image.data.length; i += 4) {
    const grey = 96 + random() * 64;
    image.data[i] = image.data[i + 1] = image.data[i + 2] = grey;
    image.data[i + 3] = 255;
  }
  context.putImageData(image, 0, 0);

  // Short fibres, wrapped at the edges so the tile repeats without a seam.
  // A copy that starts further outside the tile than its fibre is long cannot reach it, so it is not drawn.
  context.lineWidth = 1;
  for (let i = 0; i < 900; i++) {
    const x = random() * TOOTH_SIZE;
    const y = random() * TOOTH_SIZE;
    const angle = random() * Math.PI;
    const length = 4 + random() * 10;
    const tone = random() > 0.5 ? 255 : 0;
    const reaches = (start: number) => start > -length - 2 && start < TOOTH_SIZE + length + 2;
    context.strokeStyle = `rgba(${tone}, ${tone}, ${tone}, 0.12)`;
    for (const offsetX of [-TOOTH_SIZE, 0, TOOTH_SIZE]) {
      for (const offsetY of [-TOOTH_SIZE, 0, TOOTH_SIZE]) {
        if (!reaches(x + offsetX) || !reaches(y + offsetY)) continue;
        context.beginPath();
        context.moveTo(x + offsetX, y + offsetY);
        context.lineTo(x + offsetX + Math.cos(angle) * length, y + offsetY + Math.sin(angle) * length);
        context.stroke();
      }
    }
  }

  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(TOOTH_REPEATS_PER_UNIT, TOOTH_REPEATS_PER_UNIT);
  return texture;
}

const tooth = paperTooth();

const card = (colour: string, roughness: number) =>
  new MeshStandardMaterial({ color: colour, roughness, bumpMap: tooth, bumpScale: 1.2 });

/**
 * The whole material range of the scenes: cut card in four brand colours.
 * Ivory is paperwork, stone is what the client already runs, lemon is what
 * the studio adds, ink is the studio's own stationery.
 */
export const MATERIAL = {
  ivory: card(brandColour("ivory"), 0.95),
  stone: card(brandColour("muted"), 0.9),
  lemon: card(brandColour("lemon"), 0.9),
  ink: card(brandColour("ink"), 0.55),
} as const;

export type MaterialName = keyof typeof MATERIAL;

/**
 * The bench under a dark plate: ink card, lifted a sixth of the way to
 * stone so the pool of the key light and the shadows in it can be seen.
 */
const BENCH_LIFT = 0.16;
export const BENCH_MATERIAL = new MeshStandardMaterial({
  color: new Color(brandColour("ink")).lerp(new Color(brandColour("muted")), BENCH_LIFT),
  roughness: 1,
  bumpMap: tooth,
  bumpScale: 1.2,
});
