# Arbour Works website

The website for [Arbour Works](https://arbourworks.com.au), an independent design and software studio in South Yarra, Melbourne. Three pages, a blog and the legal pages, built with Next.js 16 (App Router), Tailwind CSS 4, MDX and three.js through React Three Fiber.

| Page | What it is for |
| --- | --- |
| `/` | What the studio does: six services, each with a 3D model that scrolls from how the job runs today to how it runs once built |
| `/about` | Who does the work and how a job runs |
| `/contact` | The enquiry: five short steps, then a booking calendar or a reply by email |
| `/blog` | Plain explanations of each kind of work the studio does, newest first, linked from the footer |
| `/blog/<slug>` | One post |
| `/blog/feed.xml` | The posts as an RSS feed |
| `/privacy`, `/terms` | The privacy policy and the terms of use, linked from the footer |
| Any other address | A 404 page with links back into the site |

Crawlers and browsers also read `/sitemap.xml`, `/robots.txt`, `/llms.txt` (a summary for AI assistants) and `/manifest.webmanifest`, all built from the same content as the pages.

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
| `ARBOUR_API_KEY` | Server only. Create a dedicated key in Arbour under Settings > Integrations. Store it as a sensitive production variable on Vercel |
| `ARBOUR_PIPELINE_ID` | The workflow ID at the end of its Settings > Workflows address |
| `ARBOUR_ASSIGNEE_ID` | Optional. The member ID in the team member’s availability URL. Arbour sends assignment alerts to this person. Without it, enquiries are unassigned |
| `NEXT_PUBLIC_BOOKING_URL` | Optional. The inline embed address of a Google Calendar appointment schedule (Share, Website embed, Inline, then the iframe's `src`) |
| `GOOGLE_SITE_VERIFICATION` | Optional. The content value of Google Search Console's verification meta tag. Set it before building. Verifying by DNS record needs neither this nor the next |
| `BING_SITE_VERIFICATION` | Optional. The content value of Bing Webmaster Tools' verification meta tag. Set it before building |

The form needs both Arbour settings. If either is missing, the visitor keeps their answers and sees that the enquiry did not send. Without a booking link, the confirmation offers an email reply only.

The studio's address and map coordinates, the reply-time promise and the social links are in `src/content/site.ts`. A social profile with no link yet shows in the footer as plain text, and joins the structured data once it has one. Each page's title and description in search results, and the day each legal page last changed, are in `src/content/meta.ts`.

## Write a blog post

Add one file to `src/content/blog`. Its name is the post's address, so `manual-labour-automation.mdx` is published at `/blog/manual-labour-automation`.

```mdx
export const post = {
  title: "Order entry automation: how it works and when to skip it",
  description: "How order entry automation reads purchase orders from emails and PDFs, matches them to your catalogue and drafts the order in your ERP for a person to approve.",
  published: "2026-12-21",
  updated: "2027-02-03",
  service: "orders",
};

The first paragraph. Write the rest in markdown, with `##` for headings. The title is the page's only `h1`.
```

| Field | What it does |
| --- | --- |
| `title` | The heading, the browser tab, the share card and the title in search results. Search results add " / Arbour Works" if the whole still fits in 60 characters |
| `description` | The introduction under the heading, and the summary in search results, the blog list and the feed. 140 to 160 characters, so search results show it whole |
| `published` | The day it went live, as YYYY-MM-DD. Posts are listed newest first, and posts from the same day in the order of their services |
| `updated` | Optional. The day it last changed in substance, as YYYY-MM-DD, after `published`. Search engines are told it changed |
| `service` | Optional. One of `integration`, `quoting`, `portal`, `orders`, `brand` or `saas`. The post shows that service's model |

Reading time is worked out from the word count. A missing or misspelt field, a description of the wrong length, or an `updated` day not after `published` stops the build with a message naming the file and the field. Run `make check` and `make build` before publishing.

Each post gets its own share card, structured data and a place in the sitemap, the feed and `/llms.txt`. It ends with a link to its service on the home page and links to three other posts. To point a reader to another post in the text, link to its address, for example `[order entry automation](/blog/manual-labour-automation)`.

## How it is put together

Every word is server-rendered HTML. The 3D loads afterwards and draws into the plates left for it, so the headline is the first thing painted and every page reads the same without WebGL.

- `src/content` holds the copy and the studio's details. Long-form text, the blog posts and the legal pages, is MDX, and `src/mdx-components.tsx` sets it in the design system.
- `src/components` holds the page sections and the enquiry.
- `src/three` holds everything three.js. It is loaded lazily and never runs on the server.
- `src/lib` holds everything that is not a component: the scroll maths and the enquiry rules (both pure and unit-tested), the small stores that pass scroll and enquiry progress to the 3D, the saved draft, the code that sends an enquiry to Arbour, the blog loader, which reads and checks every post, and what search engines read (below).

### Search

Every page is prerendered: the root layout sets `ensureStatic = "navigation"`, so the build fails if a change would make any page render per request. Titles, descriptions and structured data are in the first HTML response for every crawler.

- **Titles and descriptions.** `src/content/meta.ts` holds them, and `pageMetadata` in `src/lib/metadata.ts` adds the canonical address and the feed link. Titles put the page first and the studio's name last ("About the studio in South Yarra, Melbourne / Arbour Works"). `src/lib/seo.test.ts` checks their lengths.
- **Structured data.** `src/lib/schema.ts` builds the schema.org data from the same facts as the pages: the studio as a `LocalBusiness` with its address, coordinates and six services, and the site, on every page; `AboutPage` and `ContactPage`; the `Blog`; each post as a `BlogPosting` with its breadcrumb.
- **Share cards.** `src/lib/shareCard.tsx` draws the card shown when a link is shared: one for the site, one for the blog, and one for each post with its title. The `opengraph-image.tsx` files in `src/app`, `src/app/blog` and `src/app/blog/[slug]` call it.
- **Crawl files.** The sitemap gives a date only where the content records one: a post's `published` or `updated`, a legal page's `updated`. `robots.ts` lets every crawler in, AI assistants included, and the terms of use say the same.

### One WebGL context, a canvas in every plate

Every page shares one WebGL canvas, and so one graphics context (`src/three/StageCanvas.tsx`). It is never shown. Each `Plate` holds a plain 2D canvas of its own. When a frame is drawn, each scene is drawn in a corner of the WebGL canvas at the size of its plate, and copied at once into the plate's canvas (`src/three/SceneView.tsx`).

The picture is in the plate so that the browser moves it. A browser scrolls the page without waiting for the page's code. One WebGL canvas fixed over the screen, with each scene drawn where its plate is, looks the same at rest. But by the time a drawn frame reaches the screen the page has moved on, so every scene trails its plate for as long as the page scrolls. A canvas inside the plate scrolls with the rest of the page. A scene's pose can still be a frame behind the scroll, which nobody can see. Its picture cannot be out of place, because the browser places it.

Each plate starts with a still in `public/scenes`. To refresh a still after changing a scene, open the page at the top and save the plate canvas as WebP with `canvas.toDataURL("image/webp", 0.76)`. Use the scene name for the filename. The hero has several crops for the frame sizes in `globals.css`.

A frame is drawn only when the page scrolls or resizes, when the enquiry moves on a step, or while a model is still catching up. Every plate gets a first picture before its poster disappears. Only plates on screen are redrawn. A fast scroll can reveal a cached picture even before the next frame runs. The WebGL canvas starts at one pixel and grows to the largest plate it has drawn. If the browser loses the graphics context, each plate keeps its last picture until the context comes back.

A plate's scene is written in the page's React tree and rendered in the canvas's. `src/three/tunnel.ts` carries it across.

Nothing loops. Scenes on the page play to the scroll. A model on a plate of its own plays over three quarters of the plate's height, from when the plate is nearly half in view, or, for a plate already in the first screen, from where it rests with the page at the top. It always finishes by the end of the page, so on a page too short to scroll it shows finished. On a screen 1024 px or wider, a post's plate is pinned beside the article and plays as the reader moves through it: unplayed at the top, finished where the text ends. The page marks what the plate travels down with `PlateTrack`. The letter beside the enquiry plays to the visitor's progress through it. With reduced motion nothing eases: the hero holds still, the enquiry letter jumps from step to step, and every scrolled model is either unplayed or finished.

### Models are data

Each model in `src/three/dioramas` is a list of card parts. Each part lists where it is at moments of the model's story, from 0 to 1. `src/three/model.ts` defines the format and `Diorama.tsx` draws any model.

The map beside the address (`src/three/dioramas/map.ts`) is one of them. It shows the streets around the office, simplified from OpenStreetMap data and measured in metres from the office. Its blocks rise from a flat plan, then the studio's marker lands on 11 Wilson Street. The page credits OpenStreetMap under the map.

Because models are data, `src/three/dioramas/dioramas.test.ts` checks every model at 1,001 evenly spaced moments and six aspect ratios. At each of them:

- no two parts are closer than nine tenths of the gap they are meant to keep
- every part is clear of the bench
- every part is inside its camera's frame

Parts that rest on each other keep a small gap (`GAP` in `kit.ts`), so no two faces share a plane and nothing can z-fight. Each model's camera follows it through its story. It is fitted to everything the parts do within 0.15 of each of 21 moments, and moves in a straight line between them, so no part leaves the frame.

### The enquiry

`src/lib/enquiry.ts` describes the enquiry once: the steps, the choices, who is asked what, and what counts as a complete answer. The form checks each step against it, the Server Action (`src/app/actions.ts`) checks the whole enquiry against it again, and the CRM uses the same labels for the answers.

The order follows the research behind it: three one-tap choices first, then the one answer that takes typing, then contact details last. Someone with a plain question skips the project questions and is not offered a call. Answers are kept in the browser tab until the enquiry is sent, and nothing is sent before then. Next keeps the last three pages a visitor opened, so after one or two other pages they come back to the form on the step they left. After more than that the page is mounted afresh, and the form opens on its first step with their answers restored. A sent enquiry is cleared when the visitor leaves the page, so they come back to an empty form.

### Arbour CRM

The Studio projects workflow has two boards. Sales starts at New enquiry, followed by Discovery call booked, Scoping, Quote sent and Follow-up. Convert an accepted project to a booking to track the agreement, deposit, kick-off, design, build, client review and handover.

The website uses its own enquiry form. Under Settings > Custom fields > Pipeline items, add these fields to the chosen workflow. The server looks them up by label. Keep the spelling and capitalisation below.

| Field type | Labels |
| --- | --- |
| Short text | `Service`, `Company`, `Preferred start`, `Decision role`, `Current tools` |
| Long text | `Message` |

The server reads `GET /v1/pipeline-fields` and sends one `POST /v1/pipeline-items` to `https://api.usearbour.com`. Each enquiry starts in the first sales stage with a new primary contact and no fixed dates. Arbour requires a surname, so a single name gets a dash in that field. The server picks Website in the standard Lead source field when available. Questions skip the project fields.

Arbour treats identical submissions within 24 hours as retries. If a field is missing or the API fails, the visitor keeps their draft. The server logs the failure without the enquiry or API key. Run `npm test` to check the mapping with simulated responses.

### Brand

Colours, type sizes, grid and motion come from the Arbour Works brand kit, edition 1.1. They live as CSS tokens in `src/app/globals.css`, and the 3D materials read their colours from those tokens. The share card, the web app manifest and the browser's theme colour cannot read CSS, so they take ink, ivory and lemon from `src/content/colours.ts`, which repeats those three tokens. Logo artwork in `src/assets/brand` is the supplied artwork, unchanged. Geist is loaded through `next/font`. `DESIGN.md` records the design system as built: the palette, the type roles, the grid, the 3D materials and light, the components and the rules that keep them consistent.

three.js is pinned at 0.182, the last release before `THREE.Clock` was deprecated. React Three Fiber 9 still uses it, and later releases warn in the console on every page load.

## Before it goes live

- Set the Arbour variables on the host. Add the booking link if you want to offer calls.
- Check the reply-time promise in `src/content/site.ts` against what the studio can keep.
- Fill in the social links in `src/content/site.ts`. LinkedIn matters most for this kind of buyer.
- Prove the studio owns the domain to Google Search Console and Bing Webmaster Tools, by DNS record or with the two verification variables. Submit `https://arbourworks.com.au/sitemap.xml` to both. In Search Console, leave Search generative AI on "Include".
- Serve the site from `https://arbourworks.com.au` only, with `www` and `http` redirecting there. If a CDN such as Cloudflare sits in front, turn off its AI crawler blocking and its managed robots.txt, and let verified bots past any bot challenge, or it will undo `robots.ts`. Keep preview deployments out of search results.
- List the office on Google Business Profile, named exactly "Arbour Works", primary category "Software company". 11 Wilson St is The Commons, a shared building. Google lists an office in one only if it has signage, takes customers in business hours and is staffed by the studio's own people. If that isn't so, list the studio as a service-area business with the address hidden. If the office has a suite or level number, add it to the address in `src/content/site.ts` so the site and the profile match. Then add the profile's Maps link to the studio's structured data in `src/lib/schema.ts`. List the same details, in the same form, on Bing Places and Apple Business Connect.
- Have a lawyer check the privacy policy and the terms of use. Add a contact for privacy questions to both.
- Name the email provider in the privacy policy once chosen.
- The enquiry has a trap field for bots but no limit on how often it can be sent. Add a rate limit or a challenge on the host.
- The six service examples are illustrations. Add real projects alongside them as they finish.
