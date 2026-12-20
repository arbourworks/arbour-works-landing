# Arbour Works landing page

The landing page for [Arbour Works](https://arbourworks.com.au), an independent design and software studio in Melbourne. One page, built with Next.js 16 (App Router), Tailwind CSS 4 and three.js through React Three Fiber.

## Run it

You need Node.js 22 or later.

```bash
make install
```

```bash
make start
```

The site runs at http://localhost:3000. If that port is taken, pass another.

```bash
make start PORT=3100
```

Other targets:

| Command | What it does |
| --- | --- |
| `make check` | Lint, type-check and run the tests |
| `make build` | Production build |
| `make serve` | Serve the last production build |

## How the page is put together

Every word is server-rendered HTML. The 3D loads afterwards and draws on top, so the headline is the first thing painted and the page reads the same without WebGL.

- `src/content` holds the copy: the six services, the process steps and the studio's details.
- `src/components` holds the page sections and the contact form.
- `src/three` holds everything three.js. It is loaded lazily and never runs on the server.
- `src/lib` holds the scroll maths and the enquiry checks, both pure and unit-tested.

### One canvas, many scenes

There is one WebGL canvas, fixed over the viewport (`src/three/StageCanvas.tsx`). Each `Plate` on the page reserves a rectangle, and its scene is drawn into the part of the canvas above that rectangle. The canvas only draws when the page scrolls or resizes, or while a model is still catching up.

Scroll is the only clock. Each section reports how far it has scrolled (`src/lib/progress.ts`) and the scenes read that number when they draw. Nothing loops, so there is nothing to pause. With reduced motion the models jump between steps.

### Models are data

Each service has a model in `src/three/dioramas`. A model is a list of card parts, and each part lists where it is at moments of the story, from 0 (the job today) to 1 (the job once we've built it). `Diorama.tsx` draws any model.

Because models are data, the tests in `src/three/dioramas/dioramas.test.ts` can check every model at 41 moments and six aspect ratios:

- no two parts ever pass through each other
- no part sinks into the bench
- every part stays inside the camera's frame

Parts that rest on each other keep a 4 mm gap (`GAP` in `kit.ts`), so no two faces share a plane and nothing can z-fight. Each model's camera is fitted to a box derived from its own parts.

### Brand

Colours, type sizes, grid and motion come from the Arbour Works brand kit, edition 1.1. They live as CSS tokens in `src/app/globals.css`, and the 3D materials read their colours from those tokens. Logo artwork in `src/assets/brand` is the supplied artwork, unchanged. Geist is loaded through `next/font`.

## Contact form

The form posts to a Server Action (`src/app/actions.ts`) that emails the enquiry through [Resend](https://resend.com). Copy `.env.example` to `.env.local` and fill in the three values:

| Variable | Value |
| --- | --- |
| `RESEND_API_KEY` | A Resend API key |
| `ENQUIRY_TO` | The inbox enquiries go to |
| `ENQUIRY_FROM` | A sender on a domain verified with Resend |

Until they are set, the form tells the visitor the enquiry did not send and keeps their draft.

## Before it goes live

- Set the three contact form variables on the host.
- The six service examples are illustrations. Add real projects alongside them as they finish.
