---
name: Arbour Works
description: The Arbour Works studio website. Cut card on an ink bench, Geist, square corners, hairlines.
colors:
  ink: "#101010"
  ivory: "#f8f5ef"
  lemon: "#f4f000"
  muted: "#5c5a55"
  line: "#d0cdc6"
typography:
  display:
    fontFamily: "Geist, Arial, sans-serif"
    fontSize: "80px"
    fontWeight: 400
    lineHeight: "84px"
    letterSpacing: "-0.05em"
  section:
    fontFamily: "Geist, Arial, sans-serif"
    fontSize: "48px"
    fontWeight: 400
    lineHeight: "52px"
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Geist, Arial, sans-serif"
    fontSize: "36px"
    fontWeight: 400
    lineHeight: "40px"
    letterSpacing: "-0.03em"
  intro:
    fontFamily: "Geist, Arial, sans-serif"
    fontSize: "24px"
    fontWeight: 400
    lineHeight: "32px"
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Geist, Arial, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: "28px"
    letterSpacing: "-0.01em"
  label:
    fontFamily: "Geist, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: "20px"
    letterSpacing: "0"
rounded:
  none: "0"
spacing:
  margin: "64px"
  margin-mobile: "20px"
  gap: "24px"
  gap-mobile: "16px"
  section: "160px"
  section-mobile: "96px"
  header: "88px"
  header-mobile: "68px"
components:
  button-action:
    backgroundColor: "{colors.lemon}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "12px 20px"
  button-action-busy:
    backgroundColor: "{colors.line}"
    textColor: "{colors.ink}"
  choice:
    backgroundColor: "{colors.ivory}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "8px 16px"
    height: "48px"
  choice-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ivory}"
  text-field:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "12px 0"
  step-number:
    backgroundColor: "{colors.ivory}"
    textColor: "{colors.muted}"
    typography: "{typography.label}"
    size: "28px"
  step-number-now:
    backgroundColor: "{colors.lemon}"
    textColor: "{colors.ink}"
  step-number-done:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ivory}"
  header:
    backgroundColor: "{colors.ivory}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    height: "88px"
  plate:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.lemon}"
    rounded: "{rounded.none}"
  band-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ivory}"
---

# Design System: Arbour Works

## Overview

**Creative North Star: "Cut card on an ink bench"**

The site shows each job as a tabletop model made of cut card, photographed on a dark bench under side light. The pages around the models are plain: ivory paper, ink type in one face, square corners and one-pixel hairlines. The colour and the texture live in the models. The interface stays flat and quiet so they can.

Every model tells one story from 0 to 1: the job today, then the job once the studio has built it. The visitor's scroll plays it. Nothing moves on its own.

The tokens come from the Arbour Works brand kit, edition 1.1, and live in `src/app/globals.css`. The 3D materials read their colours from the same CSS tokens, so the page and the models cannot disagree. The share card, the manifest and the browser's theme colour cannot read CSS, so `src/content/colours.ts` repeats ink, ivory and lemon for them.

**Key Characteristics:**
- Three brand colours and two greys. No tints, gradients or shadows in the interface.
- One typeface, Geist, in two weights. Six type roles.
- Twelve columns on desktop, four on phones. One breakpoint at 768 px. A post has a second at 1024 px, where its plate moves beside its text.
- Square corners everywhere. Structure is drawn with 1 px hairlines.
- Every section carries a 3D plate. The page reads the same without WebGL.
- Scroll is the only clock. Nothing loops.

## Colors

Ink on ivory, with lemon held back for what the studio adds.

### Primary
- **Lemon** (`lemon`): the mark, the one action button per view, the scroll marker, the step being played, the text selection, and in 3D every part the studio adds. On ivory it always carries an ink outline or sits beside ink.

### Neutral
- **Ink** (`ink`): all text on light pages, the footer and invitation bands, plates, selected choices, finished steps, focus rings.
- **Ivory** (`ivory`): the page. Text on ink bands.
- **Muted** (`muted`): secondary reading text, field hints, labels that name a field or list, steps not yet reached. In 3D it is the stone card.
- **Line** (`line`): hairlines, idle borders, the busy state of the action button, the scrollbar thumb.

On ink, ivory is stepped by opacity only: 80% for reading text, 60% for labels and unlinked items, 20% for hairlines. The text-field underline is ink at 40%. The CSS also defines white, which no component uses.

The default Tailwind palette is removed. Only these colours exist.

### Named Rules
**The Lemon Rule.** Lemon means "the studio added this". In a model's "today" state there is no lemon. On a page it marks one action per view and the step being played. It is never a text colour for reading and never a background for a section.

**The No Logos Rule.** Nothing outside the palette appears. Third parties, Y Combinator included, are named in words and never shown as logos.

## Typography

**Display Font:** Geist (with Arial, sans-serif)
**Body Font:** Geist
**Label Font:** Geist, medium

**Character:** One sans in two weights. Regular 400 for every heading and all reading text. Medium 500 only for labels, buttons and the service name in a sentence. Tracking tightens as size grows. Numerals are tabular.

### Hierarchy
Desktop values are in the frontmatter. Below 768 px the sizes step down as listed.

- **Display** (400, 80/84, -0.05em; mobile 44/46): the `h1` of a page that opens with a statement. Home and About. Spans eight columns.
- **Section** (400, 48/52, -0.04em; mobile 32/36): each section's `h2`. Also the `h1` of Contact, a page that opens with a task, and of the legal pages.
- **Title** (400, 36/40, -0.03em; mobile 28/32): the heading of one item inside a section. Service titles, enquiry step questions, "Got it."
- **Intro** (400, 24/32, -0.02em; mobile 21/28): the first paragraph under a heading, list item headings, the studio's address.
- **Body** (400, 18/28, -0.01em; mobile 17/26): reading text. Kept to 60ch. Long-form text is held to 36rem, about 70 characters a line. Supporting paragraphs are muted.
- **Label** (500, 14/20, 0; same on mobile): navigation, buttons, field labels, list numbers, footer column titles, the step counter, hints and errors.

Headings wrap balanced. Paragraphs wrap pretty. Links underline 1 px thick with a 5 px offset.

### Named Rules
**The Two Weights Rule.** 400 and 500 only. Hierarchy comes from size and from muted against ink, never from bold, italics, capitals or letter-spacing.

**The Label Names Something Rule.** A label names a field, a list column or a term in a pair ("Today, for example", "With us"). It never sits above a heading as a tag line.

## Layout

- **Container:** 1280 px at most, centred, with 64 px margins (20 px on phones).
- **Grid:** twelve columns with a 24 px gap. Four columns with a 16 px gap below 768 px, where almost everything spans the full width.
- **Common splits:** heading in 8 with the intro in 4, set against the bottom of the heading. Section heading in 4 or 5, text in 6 or 7. Text in 6 with a plate in 5 or 6. A column is often left empty between the two sides.
- **Section rhythm:** 160 px between sections (96 px on phones). 64 px from header to the first heading (48 px). Ink bands pad 112 px top and bottom (80 px).
- **Inside a section:** 24 px from heading to intro, 32 to 48 px to the next block, 8 px from a label to its value.
- **Lists:** each row opens with a hairline and pads 12 or 20 px. No cards, no boxes around rows.
- **Header:** sticky, 88 px tall (68 px on phones), ivory, with a hairline under it. Anchors scroll clear of it.
- **Pinned plate:** on Home the service plate sticks under the header while the six services scroll past. Beside the text in eight columns on desktop, above the text on phones with an ivory band under it. On Contact the plate sticks beside the form on desktop and follows it on phones. On a post, from 1024 px, the plate sticks beside the title and the text for the length of the article, and is never taller than the space under the header.
- **Page order:** header, sections, the ink invitation band, the ink footer. Contact has no invitation band, because the page is the invitation.

## Elevation & Depth

The interface is flat. There are no box shadows, no blur and no layered surfaces. Depth exists only inside the 3D plates, where it is real: card casts shadows on the bench.

### The 3D language

**Materials.** Everything is cut card with the same paper tooth. Four colours, each with one meaning:
- **Ivory card** is paperwork: sheets, letters, labels, lines on a screen.
- **Stone card** (the muted token) is what the client already runs: their tools and systems, as blocks with an ivory label.
- **Lemon card** is what the studio adds: rails, connectors, confirmations, the mark.
- **Ink card** is the studio's own stationery: envelopes, business cards, screens. It is slightly less rough, so it catches the light.

A part can have a different edge colour from its face (ink cards with lemon edges). The bench is ink lifted 16% towards stone, so the pool of light and the shadows show.

**Form.** Parts are flat rectangles of card, or the mark cut from card. No lettering: text is shown as bars. Parts that rest on each other keep a 0.004 gap, so no two faces share a plane. Paper is 0.012 thick.

**Light.** One set-up for every scene. A key spot rakes in low from the left (position -8, 6, 4, intensity 3.2, soft-edged cone) and casts soft shadows. A hemisphere fill at 1. A faint rim from behind at 0.5. Flat-lying card shows close to its exact brand colour. Tone mapping is off.

**Camera.** A narrow lens (16 to 22 degrees) from a three-quarter view, like a product shot. The six service models and the process model share one shot: elevation 36, azimuth -22, field of view 16. The map is shot from higher, elevation 52, so the streets show, and swung 9 degrees so north is straight up. The camera is fitted to the box around the model at 21 moments, with a 16% margin, and moves in straight lines between them. The model fills the frame at every moment and at every aspect ratio, and never leaves it.

**Two surfaces.** A plate is either a dark photograph (ink ground, lit bench) or drawn straight onto the page (no bench, shadows only, at 26% strength). Dark plates sit on ivory. Page-drawn models sit beside text, on ivory or on an ink band.

### Motion

- **Interface:** 180 ms, ease-out `cubic-bezier(0.16, 1, 0.3, 1)`, at most 4 px of travel. Used for colour changes and the link arrow.
- **Models:** scroll sets the moment. A service block's progress runs from 0 when its top reaches the reading line (half way down the screen, 70% on phones) to 1 when its bottom does. The bench slides the model in over 0 to 0.15. The model rests in "today" until 0.42, plays to 0.90, then rests finished. The numbered steps and the Today to With us marker light from the same number.
- **Other models** play as their plate rises into view, over three quarters of its height: from when it is 0.45 of its height into view, or, for a plate already in the first screen, from where it rests with the page at the top. Play always ends by the end of the page, so on a page too short to scroll the model shows finished. The enquiry letter plays to the visitor's progress through the form instead.
- **A post's pinned plate** plays as it travels down the article: unplayed with the plate level with the breadcrumb, finished when the bottom of the plate meets the end of the text. Below 1024 px the plate is in the flow and plays as it scrolls past, like any other.
- **Easing:** parts ease in and out between their keys. The drawn value follows the scroll with a short lag, so wheel steps read as one movement. A frame is drawn only when something changed.
- **Reduced motion:** interface durations and travel go to zero. The hero holds still. The enquiry letter jumps from step to step. Every scrolled model is either unplayed or finished.

### Named Rules
**The One Clock Rule.** Scroll, or progress through the form, is the only thing that moves a model. Nothing loops, idles or plays on load.

**The Flat Page Rule.** No shadows, gradients or blur in the interface. If something needs depth, it is a model on a plate.

**The No Shared Plane Rule.** Every model is data, and tests check it at 1,001 moments and six aspect ratios: no parts touch, nothing sinks into the bench, nothing leaves the frame.

## Shapes

Square corners on everything: buttons, choices, plates, step numbers, the scroll marker, the booking frame. Radius is zero.

Borders are 1 px. Line colour when idle, ink when active or selected. On ink bands hairlines are ivory at 20%. The focus ring is the one heavier line: 2 px in the current text colour with a 3 px gap, so it is ink on light and ivory on dark.

Plates are 7:5 unless a section gives them a height (the hero plate is 58% of the screen height, 44% on About). The one curve in the system is the mark's. It appears as the logo, as the poster inside a plate, and as cut card.

## Components

### Action button
- **Shape:** square, 1 px ink border, 12 px by 20 px padding, label type.
- **Colour:** lemon with ink text, on ivory and on ink alike.
- **Content:** words, a 24 px gap, then the link arrow.
- **Hover:** the arrow moves 4 px up and right. The button itself does not change.
- **Busy:** background turns to line, cursor shows progress, the label says "Sending".
- **Use:** one per view. Every button that leads to the enquiry says "Start a project".

### Text link
- Label type, underlined. Sits beside the action button as the second choice ("See the work"), or alone with an arrow ("About the studio"). Navigation links underline on hover only.

### Link arrow
- 24 px, 1.5 px stroke, pointing up and right. It is the only icon on the site. It marks a way forward: the action button, the Contact link, a link to another page.

### Header and footer
- **Header:** ink logo at 168 px wide (140 px on phones, 120 px below 360 px so it clears the navigation), then Work, About and Contact in label type. Work is hidden on phones. Contact carries the arrow.
- **Footer:** an ink band on the twelve-column grid. Reverse logo and descriptor in five columns, then Pages and Elsewhere in the last four, two columns each (side by side on phones). Pages ends with Blog, which the header never links to. Column titles are labels at ivory 60%. A profile with no link yet shows as plain text at ivory 60%. A hairline, then the name and domain at ivory 60%, and the privacy policy and terms of use lined up under the two lists, all in label type. The two legal links are padded out to a 44 px target.
- The logo is the supplied artwork: ink on light, reverse on ink. Never retyped or animated.

### Plate
- The frame a 3D scene is drawn in. Hidden from assistive technology.
- Each plate starts with a still of its own scene. The hero still matches the shape of its frame and fades out over 180 ms when the first frame is ready. Other plates and visitors who prefer reduced motion switch immediately. The still stays if WebGL cannot run.
- Each plate holds a canvas of its own, so its picture scrolls with the page and passes under the header like any other content. One WebGL canvas, never shown, draws every scene and copies it into its plate. Offscreen plates keep their last picture until they return. The canvases ignore the pointer.

### Service block
- A title, then two labelled paragraphs: "Today, for example" and "With us". The second opens with the service name in medium weight.
- **Marker:** "Today" and "With us" in label type either side of a hairline. A 12 px lemon square with an ink border slides along it with the scroll.
- **Steps:** a numbered list, hairline above each row. The number sits in a 28 px square. Next: line border, muted text. Now: ink border, lemon fill, ink text. Done: ink fill, ivory number, ink text.
- Each block is at least one screen tall, so one model plays per screen.

### Numbered and plain lists
- Process steps: a muted label number, an intro-size heading, a muted body line, hairlines between rows and one to close.
- Capability lists: three columns on desktop, each opening with a hairline, intro-size heading over muted body.

### Share card
- 1200 by 630, for links shared in social posts and chat. Ink ground, the reverse logo at the top left, and the band of the mark in lemon along the bottom.
- The blog and each post add a title in Geist Regular, ivory, at 60 px with the section role's tracking. Their band is cut lower so the curve never meets the text.

### Location
- "Where we are", on About and under the enquiry on Contact. The heading and the address take four columns and the map plate eight. On phones the address comes first and the map follows.
- **Address:** intro type, set against the bottom of the plate. Under it, one muted line on the walk from the nearest stations, then "Open in Google Maps" as a text link with the arrow. It opens in a new tab.
- **Map plate:** the streets around the office on a dark plate. Built blocks are ivory card with a stone cut edge, like mount board, and the streets are the gaps between them. Parks, the railway and the station are flat stone. The studio's marker is the only lemon: a block of ink card with a lemon edge, carrying the mark.
- **Story:** unplayed, the plan lies flat. Played, the blocks rise in a wave from the station, then the marker lands on the office.
- **Caption and credit:** under the plate, in muted label type, a sentence on how to read the map ("Looking north over South Yarra…"), kept to 60ch, then "Map data © OpenStreetMap contributors", linked to OpenStreetMap's copyright page.

### Enquiry
- **Step counter:** "Step 2 of 5" in muted label type, with an underlined "Back" link from the second step.
- **Question:** title type. It takes focus when the step changes.
- **Choice:** a full-width target at least 48 px tall with a 1 px line border, two columns from 640 px. Selected: ink fill, ivory text. Keyboard focus draws the ring on the whole target. A step with a single pick moves on at the tap.
- **Text field:** a label above, then an underline only (ink at 40%), no box. "Optional" sits at the right of the label in muted. A hint sits under the field in muted label type.
- **Error:** the underline turns full ink and a line under the field reads "Fix this:" in medium weight, then the problem. No red. The message does not rely on colour.
- **Sent:** "Got it." in title type, the next step in intro type, then the booking calendar in a line-bordered frame when one is set up.
- **The letter:** the plate beside the form gains a line as each step is answered. When the enquiry is sent the letter slides into its envelope and the envelope is stamped with the mark.

### Long-form text
- Posts and legal pages are MDX under `src/content`. `src/mdx-components.tsx` maps the markdown to the type roles: `h2` is title, `h3` intro, everything else body.
- **Column and measure:** the column is the page's full width, up to 760 px (eight desktop columns). Every text block in it is held to one 36rem measure, about 70 characters of body type a line, so headings and quotes end at the same edge as the paragraphs. A table keeps the column's width.
- Blocks sit 24 px apart, list items 8 px. A `h2` has 64 px above it and a `h3` 40 px. A rule is a hairline with 48 px either side.
- Lists keep muted square or numbered markers. A quote is intro type under a hairline.
- **Table:** the head is ruled in ink and each row in line. Cells are at least 14ch wide, so three columns scroll sideways on a phone and are never squeezed. The scrolling region runs to the right edge of a phone's screen, so the column it cuts off shows there is more. It takes keyboard focus, with the focus ring, and is named for assistive technology.
- `strong` is medium weight. A link to a page on the site goes through `next/link`, any other is a plain link, both underlined.
- A legal page opens with its title in section type and a muted "Last updated" date, then its text, then the invitation band.
- **Post:** a breadcrumb (Home / Blog) of underlined label links with a muted slash between them, then the title in section type, the introduction, and the byline: who wrote it, the date and the reading time. Then its service's plate, then its text.
- **Post, from 1024 px:** the title and the text take the first seven columns. The plate takes the last five, starts level with the breadcrumb and stays pinned 24 px under the header until the text ends.
- **End of a post:** a hairline closes the text. Under it, a link with the arrow to the post's service on the home page. Then "Other notes", a label over three hairline rows, each an underlined link to another post that fills its row. Then the invitation band.
- **Blog list:** each row is one link, with the post's plate, title and description, then the date and the reading time. The author is named on the post only.
- A missing page opens like About: "This page isn’t here." in display type, an intro line, three underlined links back into the site, then the invitation band.

### Copy
- Upbeat, dry, human. Australian English. Short sentences and concrete nouns, in the words of the client's job.
- Headings are plain statements or questions in sentence case, with no closing full stop on statements.
- Show the job first, then name the service. Examples are labelled as examples.
- No em dashes, no exclamation marks, no sales words, no urgency. Saying no is as easy as saying yes.
- No prices, no named people, no invented clients or results.

## Do's and Don'ts

### Do:
- **Do** build every page from the six type roles and the five colours. Add nothing.
- **Do** give every section a plate, and give every plate a model that plays from 0 to 1 on scroll.
- **Do** build models from the four cards only, with their meanings: ivory paperwork, stone tools, lemon for what the studio adds, ink stationery.
- **Do** keep lemon out of a model's "today" state.
- **Do** separate things with space and hairlines.
- **Do** end a page with the ink invitation band and the footer, unless the page is itself the enquiry.
- **Do** keep every word in server-rendered HTML, so the page is complete without WebGL.
- **Do** keep the 2 px focus ring with its 3 px gap on anything that takes focus.

### Don't:
- **Don't** round a corner, add a box shadow, or use a gradient or blur.
- **Don't** put two lemon buttons in one view, or set reading text in lemon.
- **Don't** use bold, italics, capitals or tracking for emphasis.
- **Don't** put a small label above a heading.
- **Don't** use icons other than the link arrow, or show any third-party logo.
- **Don't** put lettering in a model. Text is bars of card.
- **Don't** let anything loop, autoplay or move on a timer.
- **Don't** show an error by colour alone.
- **Don't** wrap content in cards. A row with a hairline is the container.
