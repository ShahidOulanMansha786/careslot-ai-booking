---
name: CareSlot Family Clinic
description: A boutique clinic front desk on the web. Warm ivory, deep forest green, and one calm way to book.
colors:
  ivory: "#faf7f2"
  linen: "#f2ede5"
  sand: "#e6dfd4"
  sand-strong: "#d3c9ba"
  card: "#ffffff"
  forest: "#1f4a3d"
  forest-deep: "#14342a"
  forest-soft: "#e4ece7"
  sage: "#6f8f7f"
  clay: "#9a5a34"
  clay-soft: "#f5e9df"
  ink: "#1c2420"
  stone: "#5f6862"
  on-forest: "#fbf9f5"
  destructive: "#b3261e"
  destructive-soft: "#fbeceb"
typography:
  display:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "5rem"
    fontWeight: 450
    lineHeight: 1.02
    letterSpacing: "-0.018em"
  headline:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "3rem"
    fontWeight: 450
    lineHeight: 1.08
    letterSpacing: "-0.018em"
  title:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "1.5rem"
    fontWeight: 450
    lineHeight: 1.25
    letterSpacing: "-0.018em"
  body-lead:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.625
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.25
rounded:
  sm: "8px"
  md: "12px"
  lg: "14px"
  xl: "18px"
  2xl: "22px"
  3xl: "28px"
  full: "9999px"
spacing:
  gutter-phone: "20px"
  gutter-wide: "32px"
  section: "80px"
  section-wide: "112px"
components:
  button-primary:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.on-forest}"
    rounded: "{rounded.full}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.forest-deep}"
  button-outline:
    backgroundColor: "{colors.card}"
    textColor: "{colors.forest-deep}"
    rounded: "{rounded.full}"
    padding: "0 20px"
    height: "44px"
  button-ghost:
    textColor: "{colors.forest-deep}"
    rounded: "{rounded.full}"
    padding: "0 20px"
    height: "44px"
  time-chip:
    backgroundColor: "{colors.card}"
    textColor: "{colors.forest-deep}"
    rounded: "{rounded.full}"
    padding: "0 20px"
    height: "44px"
  time-chip-selected:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.on-forest}"
    rounded: "{rounded.full}"
  service-chip:
    backgroundColor: "{colors.linen}"
    textColor: "{colors.forest-deep}"
    rounded: "{rounded.full}"
    padding: "0 14px"
    height: "32px"
  service-chip-selected:
    backgroundColor: "{colors.forest-deep}"
    textColor: "{colors.on-forest}"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "0 14px"
    height: "44px"
  card:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.2xl}"
    padding: "20px"
  panel:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.3xl}"
    padding: "28px"
  badge-success:
    backgroundColor: "{colors.forest-soft}"
    textColor: "{colors.forest}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
  nav-link-active:
    backgroundColor: "{colors.forest-soft}"
    textColor: "{colors.forest-deep}"
    rounded: "{rounded.full}"
    padding: "8px 16px"
---

# Design System: CareSlot Family Clinic

## Overview

**Creative North Star: "The Boutique Front Desk"**

CareSlot should feel like walking into a small private clinic with a good reception desk: warm light, soft materials, one calm person who knows the diary. It is not a hospital system and not a notebook. The page is warm ivory with linen bands. Deep forest green is the one strong colour and carries every action, every selected choice and every confirmed visit. A little clay marks small details, never a whole surface.

Type does most of the work. Newsreader, a soft optical serif, sets headings, and each big heading puts its key phrase in italic ("one message.", "the front desk"). Geist sets everything you read or tap. Shapes are soft: pill buttons and chips, large rounded cards, and one signature shape, the arch, which is a doorway. The arch frames the hero photo and forms the logo mark and the favicon.

The system has two stances in one world. The landing page **Persuades**: big serif headlines, real photos in frames, wide spacing, one entrance moment. The app pages (login, signup, dashboard, appointments, booking, chat) **Operate**: same colours and shapes, but smaller type, denser lists, no entrance animation, and forest saved for what the patient can tap or has chosen.

**Key Characteristics:**
- Warm ivory page, linen bands, white cards with thin sand borders.
- Forest green is the only strong colour; clay is a small accent only.
- Newsreader display with italic emphasis on the key phrase; Geist for body and controls.
- Pill buttons and chips; 2xl to 3xl rounded surfaces.
- The arch (a doorway) as the signature shape.
- Real photos, always framed, never under a scrim.
- One entrance moment on the landing page, and none when reduced motion is on.

## Colors

A warm, quiet palette: cream paper tones, one deep green voice, and a touch of terracotta.

### Primary
- **Forest** (`forest`): primary buttons, selected time chips, selected days, the patient's own chat bubbles, the confirmed seal, focus rings and the line "Booked. See you then." It is the colour of action and of a choice that has been made.
- **Deep Forest** (`forest-deep`): headings and strong text, the hover state of primary buttons, the selected service chip, and the landing footer band.
- **Forest Mist** (`forest-soft`): a quiet forest tint for the active nav pill, success badges, step number discs on the booking form, and a booked message in chat.

### Secondary
- **Clay** (`clay`): small accents only. Icons inside pills and cards (the clock on the hours pill, the sparkle in the request box, the calendar icon on the confirm card), the dots beside the how-it-works steps, and the word "Closed" in opening hours.
- **Clay Blush** (`clay-soft`): text selection background. Nothing else.

### Neutral
- **Ivory** (`ivory`): the page background and the browser theme colour. Also the inner surface of the sample chat.
- **Linen** (`linen`): full-width bands (how it works, the auth side panel), unselected service chips, skeletons, the date tile on a normal appointment card, and ghost hover.
- **Sand** (`sand`): default borders and dividers on cards, tables and headers.
- **Strong Sand** (`sand-strong`): borders on inputs, pills and unselected chips, where the edge must be seen.
- **White Card** (`card`): cards, inputs, dialogs, the chat panel.
- **Ink** (`ink`): plain body text.
- **Stone** (`stone`): secondary text: lead paragraphs, hints, meta lines, unselected nav links, placeholders.
- **Sage** (`sage`): the typing dots only.
- **Destructive Red** (`destructive`, `destructive-soft`): errors, cancelled badges and the cancel action. Never decorative.

### Named Rules
**The One Voice Rule.** Forest is the only strong colour on any screen. If something needs to stand out and it is not an action, a choice or a confirmation, it does not get forest.

**The Clay Pinch Rule.** Clay is for small things: an icon, a dot, a single word. Never a button fill, a band, a heading or a large area.

**The Stone Rule.** Secondary text is stone, not a lighter grey and not a tint of forest. Stone on ivory is the lightest text allowed.

## Typography

**Display Font:** Newsreader (with Georgia, serif), optical sizing on, normal and italic.
**Body Font:** Geist (with system-ui, sans-serif).

**Character:** A soft, bookish serif for the clinic's voice, paired with a clean, neutral sans for everything practical. The serif speaks; the sans works.

### Hierarchy
- **Display** (450, 2.85rem on phones, 3.75rem at sm, 5rem at lg, line-height 1.02): the landing hero headline only. Max width about 14 characters per line.
- **Headline** (450, 2.25rem on phones, 3rem at sm, line-height 1.08): landing section headings and the footer line. Auth page titles use 2.25rem to 2.75rem.
- **Title** (450, 1.5rem to 1.875rem): dialog titles, booking form step headings, the opening hours card heading, the day number in the date tile. Service names in the fees table use 1.25rem.
- **Body Lead** (400, 1.125rem, line-height 1.625, stone): the paragraph under a landing headline. Keep it to about 36rem wide.
- **Body** (400, 0.875rem to 1rem): app text, chat messages, card meta lines, form text.
- **Label** (500, 0.875rem): buttons, field labels, chip text, card titles in Geist. Small chips use 0.75rem.

### Named Rules
**The Italic Turn Rule.** A big serif heading may put one key phrase in italic, usually the end of the sentence. One italic phrase per heading, never a whole heading, never body text.

**The Serif Speaks Rule.** Newsreader is for headings, names and the clinic's voice. Controls, labels, chip text and running text stay in Geist. Times and prices use tabular numbers.

**The Plain Label Rule.** Labels sit in sentence case at weight 500. No small uppercase labels above headings and no wide letter spacing.

## Layout

The landing page uses a 12-column grid inside a 1280px max width, with 20px side gutters on phones and 32px from sm up. Sections breathe: 80px top and bottom on phones, 112px at lg. Text and photo split about 7 to 5, and text columns often start at column 9 for a quiet asymmetry. Linen bands and a single sand rule separate sections, not boxes.

App pages sit in a narrower 1152px container with 16px to 24px gutters and a denser vertical rhythm. The app header is sticky with a light ivory blur; on phones the nav moves to a second row of pill links.

Every multi-column grid starts as one column on phones (`grid-cols-1`) and only splits at sm or lg, so long words or wide content cannot push the page sideways. Time chip grids are the one exception: 3 columns on phones and 4 from sm, because each chip is short and fixed in shape. Flex children that hold text use `min-w-0` so text truncates instead of widening the row.

On the booking form, the summary and confirm button stick to the bottom of the screen on phones and become a normal rounded card from sm up.

## Elevation & Depth

Depth is soft and warm. Most surfaces are flat white on ivory with a thin sand border. Two shadows exist, both tinted with the ink and forest colours rather than plain black, so they read as warm light, not grey.

### Shadow Vocabulary
- **Soft** (`box-shadow: 0 1px 2px rgb(28 36 32 / 0.04), 0 8px 24px -12px rgb(28 36 32 / 0.12)`): primary buttons, the request box at rest, small cards, the confirmed seal, card hover.
- **Lift** (`box-shadow: 0 2px 4px rgb(28 36 32 / 0.04), 0 24px 48px -20px rgb(20 52 42 / 0.28)`): framed photos, the sample chat, dialogs, the chat panel, the chat launcher, a just-booked appointment card, and the request box while focused.

### Named Rules
**The Two Shadows Rule.** Use soft or lift, nothing else. No hard offset shadows, no coloured glows, no stacked custom shadows.

**The Earned Lift Rule.** Lift is for things that float above the page (photos, dialogs, the chat) or that just changed for the patient (a new booking). Ordinary list items stay soft or flat.

## Shapes

The form language is soft and round. The base radius is 14px, and the scale steps from 8px to 28px.

- **Pills** (full radius): every button, time chip, service chip, suggestion chip, badge, nav link, the request box and the hours pill on the hero photo.
- **Inputs and alerts** (18px): text fields, text areas, inline alerts and skeletons.
- **Cards** (22px): appointment cards, service options, day tiles, the confirm card, chat bubbles, the date tile.
- **Panels** (28px): the sample chat, the opening hours card, dialogs, the chat panel and the framed waiting-room photo. On phones, dialogs open as bottom sheets with only the top corners rounded.
- **Chat bubbles** keep one small corner (6px) on the speaker's side: bottom right for the patient, bottom left for the clinic.
- **The arch** (top corners fully round, bottom corners 22px): the doorway. It frames the hero and auth photos and is the inside of the logo mark and favicon (a forest rounded square with an ivory doorway and a forest cross).

### Named Rules
**The Doorway Rule.** The arch is the clinic's signature. Use it for one photo per view and for the mark. Do not put it on buttons, cards or icons.

## Components

### Buttons
Calm, confident pills.
- **Shape:** full pill.
- **Sizes:** sm 36px tall, md 44px (default), lg 48px.
- **Primary:** forest fill, near-white text, soft shadow. Hover darkens to deep forest. Press scales to 0.98.
- **Outline:** white fill, strong sand border, deep forest text; hover moves the border toward forest and the fill to ivory.
- **Ghost:** no fill, deep forest text, linen on hover. The cancel action is a ghost button in red with a soft red hover.
- **On the forest footer:** primary becomes an ivory pill with deep forest text; outline becomes a thin translucent white border on transparent.
- **Focus:** a 2px ivory gap and a 2px forest ring, on every focusable element.
- **Loading:** a spinner inside the button, which is disabled at 55% opacity.

### Chips
- **Time chip:** 44px pill, white with a strong sand border, deep forest text in tabular numbers. Hover lifts 2px and fills forest. Selected is a solid forest fill with near-white text.
- **Service chip (landing):** 32px pill on linen; selected is solid deep forest.
- **Suggestion chip (chat):** same as a time chip. Starter suggestions in an empty chat hover to forest mist instead of solid forest.
- **Badge:** small pill in a soft tint: forest mist for confirmed (with a check), linen for pending, completed or "Booked in chat", soft red for cancelled.

### Cards / Containers
- **Corner Style:** 22px for list items, 28px for panels.
- **Background:** white on ivory, or ivory inside a linen band.
- **Border:** thin sand.
- **Shadow Strategy:** flat or soft at rest, soft on hover, lift only when floating or just booked.
- **Internal Padding:** 16px to 20px for cards, 24px to 32px for panels.
- **Appointment card:** a 64px date tile (serif day number, small month) in linen, or in forest when the visit was just booked; then the title, status badges and a stone meta line; reschedule and cancel pills on the right, or full width under the card on phones.

### Inputs / Fields
- **Style:** 44px tall, white, strong sand border, 18px corners, 15px text, stone placeholder.
- **Focus:** the border turns forest, plus the global forest ring.
- **Error:** red border and a small red message under the field. Hints are small stone text.
- **Request box (landing):** one long pill holding a clay sparkle icon, the input and a forest "Find a time" pill button. Focus lifts it to the lift shadow.
- **Chat composer:** an auto-growing rounded field on ivory that turns white on focus, with an icon send button.

### Navigation
- **Landing header:** logo on the left; stone pill links that darken to deep forest on hover; a small primary pill "Book a visit".
- **App header:** sticky, ivory at 90% with blur and a sand bottom border. The active link is a forest mist pill. On phones a second row holds three equal pill links (Dashboard, Appointments, Book).
- **Logo:** the arch mark beside "CareSlot" in Newsreader, with "Family Clinic" in small stone Geist under it. A light version (ivory mark, near-white text) sits on the forest footer.

### Selection
Selected things fill with forest: time chips, day tiles, the radio dot on a service option, and the landing service chip (deep forest). A selected service option card also gets a forest border, a forest ring and a light forest mist fill. Unselected items are always white or linen with a sand border.

### Confirmed Seal
A forest circle (44px by default) with a near-white check and a soft shadow. On a real, new booking it scales in once (420ms) and then draws its check (500ms, starting 220ms later). It appears only where a visit is really booked: in the chat confirm card after success, and in the landing's sample conversation, which is a labelled example of that same outcome. It is never decoration, a bullet or a general success icon.

### Chat
- **Bubbles:** patient bubbles are forest with near-white text; clinic bubbles are white with a sand border beside a small arch mark. A booked message turns forest mist with a forest check.
- **Typing:** three sage dots pulsing in a clinic bubble.
- **Confirm card:** a 22px white card with the service name (clay calendar icon), when, length and price, then Confirm and Change pills. After booking it shows "Booked. See you then." and the seal.
- **Panel:** full screen on phones; a 384px floating panel with 28px corners and the lift shadow from sm up. On the dashboard at lg it is docked in the page.
- **Launcher:** a 48px (56px from sm) forest circle in the bottom right with the lift shadow.

### Imagery
Real photographs only, from free-license stock and stored in the repo. Each photo sits in a frame: the arch for the hero and auth pages, or a 28px rounded rectangle with the lift shadow for section photos. A small white pill may sit on a photo to carry one fact (the opening hours). No dark gradient or colour wash over photos, and no text set straight on an image.

### Motion
- **The entrance moment (landing only):** the hero arch opens from the bottom (`arch-open`, 1100ms) while the headline, request box and free times settle up from a soft blur in turn (`settle`, 900ms, at 250ms, 400ms and 550ms). All use the ease `cubic-bezier(.16,1,.3,1)`.
- **The seal:** `seal-in` and `check-draw`, once, when a booking happens or when the sample card scrolls into view.
- **Everything else:** short state changes of 200ms to 300ms (colour, border, a 2px lift on chips, the launcher fading in). Dialogs and the chat panel scale up from 95% with a fade.
- **Reduced motion:** every entrance and seal animation is wrapped in `motion-safe`, and a global rule cuts all animations and transitions to near zero. Content must look finished without any motion.

## Do's and Don'ts

### Do:
- **Do** keep forest for actions, selected states and confirmed visits, and nowhere else.
- **Do** use clay only for small icons, dots and single words.
- **Do** use stone for secondary text and deep forest for headings.
- **Do** make every button, chip and badge a full pill, and every card or panel 22px to 28px round.
- **Do** put one italic key phrase in big serif headings.
- **Do** frame every photo in the arch or a 28px rounded frame with the lift shadow.
- **Do** keep to one entrance moment, on the landing page, wrapped in `motion-safe`.
- **Do** start every multi-column grid with `grid-cols-1` on phones and split at sm or lg, and add `min-w-0` to flex children that hold text.
- **Do** keep the chat launcher away from the primary action: hide it while the landing request box is in view, and hide it on phones on the booking form, where the sticky confirm bar sits.
- **Do** show the confirmed seal only for a real booking or its clearly labelled example.
- **Do** keep tap targets at least 44px tall for times, buttons and inputs.

### Don't:
- **Don't** use notebook cues: ruled lines, margin rules, handwriting fonts, rubber stamps, torn paper edges or index-card looks.
- **Don't** put eyebrow labels (small uppercase or letter-spaced text) above headings.
- **Don't** use gradient text, glass panels as decoration, or coloured glows.
- **Don't** add a second strong colour, or use clay for buttons, bands or headings.
- **Don't** cover photos with a scrim or gradient, or set text straight on an image.
- **Don't** use the arch on buttons, cards or icons, or more than once per view.
- **Don't** let the chat launcher or any floating element sit over a primary button, the request box or the confirm bar.
- **Don't** add entrance animations to app pages, or loop any animation except the typing dots and loading spinners.
- **Don't** use the confirmed seal as a decorative check or general success mark.
- **Don't** invent reviews, ratings, doctor names or counts to fill space.
- **Don't** use shadows other than soft and lift.
