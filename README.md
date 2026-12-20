# Arbour Works website

The website for [Arbour Works](https://arbourworks.com.au), an independent design and software studio in South Yarra, Melbourne. Three pages, built with Next.js 16 (App Router), Tailwind CSS 4 and three.js through React Three Fiber.

| Page | What it is for |
| --- | --- |
| `/` | What the studio does: six services, each with a 3D model that scrolls from how the job runs today to how it runs once built |
| `/about` | Who does the work and how a job runs |
| `/contact` | The enquiry: five short steps, then a booking calendar or a reply by email |

## Run it

You need Node.js 22.13 or later.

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

## Settings

Copy `.env.example` to `.env.local`.

| Variable | Value |
| --- | --- |
| `RESEND_API_KEY` | A [Resend](https://resend.com) API key. Enquiries are emailed through Resend |
| `ENQUIRY_TO` | The inbox enquiries go to |
| `ENQUIRY_FROM` | A sender on a domain verified with Resend |
| `NEXT_PUBLIC_BOOKING_URL` | Optional. The inline embed address of a Google Calendar appointment schedule (Share, Website embed, Inline, then the iframe's `src`) |
| `RESEND_API_URL` | Testing only. Sends enquiries, and the API key, to a stand-in host. Never set it on a live site |

Until the first three are set, the enquiry tells the visitor it did not send and keeps their answers. Until the booking link is set, no calendar is offered.

The studio's address, the reply-time promise and the social links are in `src/content/site.ts`. A social profile with no link yet shows in the footer as plain text.

## How it is put together

Every word is server-rendered HTML. The 3D loads afterwards and draws on top, so the headline is the first thing painted and every page reads the same without WebGL.

- `src/content` holds the copy and the studio's details.
- `src/components` holds the page sections and the enquiry.
- `src/three` holds everything three.js. It is loaded lazily and never runs on the server.
- `src/lib` holds everything that is not a component: the scroll maths and the enquiry rules (both pure and unit-tested), the small stores that pass scroll and enquiry progress to the 3D, the saved draft, and the code that emails an enquiry.

### One canvas, many scenes

There is one WebGL canvas, fixed over the viewport and shared by every page (`src/three/StageCanvas.tsx`). Each `Plate` reserves a rectangle, and its scene is drawn into the part of the canvas above that rectangle. The canvas draws only when the page scrolls or resizes, when the enquiry moves on a step, or while a model is still catching up.

Nothing loops. Scenes on the page play to the scroll, and the letter beside the enquiry plays to the visitor's progress through it. With reduced motion nothing eases: the hero holds still, the enquiry letter jumps from step to step, and every scrolled model is either unplayed or finished.

### Models are data

Each model in `src/three/dioramas` is a list of card parts. Each part lists where it is at moments of the model's story, from 0 to 1. `src/three/model.ts` defines the format and `Diorama.tsx` draws any model.

Because models are data, `src/three/dioramas/dioramas.test.ts` checks every model at 1,001 evenly spaced moments and six aspect ratios. At each of them:

- no two parts are closer than nine tenths of the gap they are meant to keep
- every part is clear of the bench
- every part is inside its camera's frame

Parts that rest on each other keep a small gap (`GAP` in `kit.ts`), so no two faces share a plane and nothing can z-fight. Each model's camera follows it through its story. It is fitted to everything the parts do within 0.15 of each of 21 moments, and moves in a straight line between them, so no part leaves the frame.

### The enquiry

`src/lib/enquiry.ts` describes the enquiry once: the steps, the choices, who is asked what, and what counts as a complete answer. The form checks each step against it, the Server Action (`src/app/actions.ts`) checks the whole enquiry against it again, and the email is written from it.

The order follows the research behind it: three one-tap choices first, then the one answer that takes typing, then contact details last. Someone with a plain question skips the project questions and is not offered a call. Answers are kept in the browser tab until the enquiry is sent, and nothing is sent before then. A sent enquiry is cleared when the visitor leaves the page, so they come back to an empty form.

### Brand

Colours, type sizes, grid and motion come from the Arbour Works brand kit, edition 1.1. They live as CSS tokens in `src/app/globals.css`, and the 3D materials read their colours from those tokens. Logo artwork in `src/assets/brand` is the supplied artwork, unchanged. Geist is loaded through `next/font`. `DESIGN.md` records the design system as built: the palette, the type roles, the grid, the 3D materials and light, the components and the rules that keep them consistent.

three.js is pinned at 0.182, the last release before `THREE.Clock` was deprecated. React Three Fiber 9 still uses it, and later releases warn in the console on every page load.

## Before it goes live

- Set the Resend variables and the booking link on the host.
- Check the reply-time promise in `src/content/site.ts` against what the studio can keep.
- Fill in the social links.
- The Y Combinator mark is YC's trademark. Its terms ask for written permission before it is used.
- The enquiry's collection notice has no privacy policy to link to yet.
- The enquiry has a trap field for bots but no limit on how often it can be sent. Add a rate limit or a challenge on the host.
- The six service examples are illustrations. Add real projects alongside them as they finish.
