---
name: CareSlot Family Clinic
description: Book a clinic visit in one message, written on the clinic's own letterhead pad.
colors:
  desk: '#e8edf1'
  paper: '#fbfcfe'
  slip-white: '#ffffff'
  rule: '#d6e2ee'
  rule-strong: '#b9cbdd'
  letterhead: '#0f5257'
  letterhead-deep: '#0a3a3e'
  letterhead-soft: '#e2eeee'
  ballpoint: '#1f3fbf'
  stamp: '#5b3fa8'
  stamp-soft: '#efeaf9'
  pencil: '#5d6f75'
  ink: '#142629'
  muted: '#edf2f6'
  destructive: '#b4232c'
  destructive-soft: '#fbecec'
  success: '#17704b'
typography:
  display:
    fontFamily: 'Gloock, Georgia, serif'
    fontSize: '5.25rem'
    fontWeight: 400
    lineHeight: '96px'
    letterSpacing: '-0.005em'
  headline:
    fontFamily: 'Gloock, Georgia, serif'
    fontSize: '3rem'
    fontWeight: 400
    lineHeight: '64px'
    letterSpacing: '-0.005em'
  title:
    fontFamily: 'Gloock, Georgia, serif'
    fontSize: '1.5rem'
    fontWeight: 400
    lineHeight: '32px'
    letterSpacing: '-0.005em'
  body:
    fontFamily: 'Geist, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: '32px'
    fontFeature: "'ss01', 'cv11'"
  hand:
    fontFamily: 'Kalam, cursive'
    fontSize: '1.7rem'
    fontWeight: 400
    lineHeight: 1.375
  label:
    fontFamily: 'Geist, system-ui, sans-serif'
    fontSize: '0.75rem'
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: '0.14em'
rounded:
  sm: '4px'
  md: '6px'
  full: '9999px'
spacing:
  ruling: '32px'
  slip-gap: '8px'
  sheet-gutter-mobile: '20px'
  sheet-gutter-tablet: '40px'
  sheet-gutter-desktop: '56px'
  section: '64px'
  section-lg: '96px'
components:
  button-primary:
    backgroundColor: '{colors.letterhead}'
    textColor: '{colors.paper}'
    rounded: '{rounded.md}'
    padding: '0 16px'
    height: '40px'
  button-primary-hover:
    backgroundColor: '{colors.letterhead-deep}'
  button-outline:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.ink}'
    rounded: '{rounded.md}'
    padding: '0 16px'
    height: '40px'
  button-outline-hover:
    backgroundColor: '{colors.muted}'
  input:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.ink}'
    rounded: '{rounded.md}'
    padding: '0 12px'
    height: '40px'
  slip:
    backgroundColor: '{colors.slip-white}'
    textColor: '{colors.letterhead}'
    rounded: '{rounded.sm}'
    height: '64px'
  slip-selected:
    backgroundColor: '{colors.stamp-soft}'
    textColor: '{colors.stamp}'
    rounded: '{rounded.sm}'
  service-key-chip:
    backgroundColor: '{colors.slip-white}'
    textColor: '{colors.letterhead}'
    rounded: '{rounded.full}'
    padding: '0 12px'
    height: '28px'
  service-key-chip-active:
    backgroundColor: '{colors.letterhead}'
    textColor: '{colors.paper}'
  chat-bubble-patient:
    backgroundColor: '{colors.ballpoint}'
    textColor: '{colors.slip-white}'
    padding: '8px 14px'
  chat-bubble-clinic:
    backgroundColor: '{colors.muted}'
    textColor: '{colors.ink}'
    padding: '8px 14px'
---

# Design System: CareSlot Family Clinic

## Overview

**Creative North Star: "The Clinic Letterhead"**

Every screen is a sheet torn from the clinic's own pad. The sheet is cool white paper with pale blue lines at one fixed pitch. It sits on a grey-blue desk. The clinic's name is printed across the top in a sharp serif, in deep clinic teal, with a printed double rule under it. The patient's own words are in a ballpoint-blue handwriting. Free times are dashed tear-off slips. A booking only becomes real when the violet rubber stamp lands on it.

The system is calm and paper-like. Depth comes from the sheet lifting off the desk and from photos clipped onto it, not from stacked cards. Colour is quiet: teal does the printing, blue is the patient's pen, and violet is kept for the one moment that matters, the confirmation. The world turned away from the usual clinic look: no teal gradient hero, no doctor stock photo set full width, no row of three feature cards.

The same pad runs through both modes. On the landing page (Persuade) the sheet is generous: big letterhead display lines, one clipped photo per section, a working request line and real slips in the first view. In the app (Operate) the sheet is the same paper and ruling, but denser: smaller letterhead headings, slips as pickers and appointment entries, and the stamp on every confirmed visit.

**Key Characteristics:**

- One ruled sheet on a desk, with lines every 32px from masthead to footer.
- Gloock letterhead for display and headings, Geist for everything you read and tap, Kalam for the patient's words and photo captions.
- Dashed tear-off slips for free times, days, services and booked visits. Only the ink changes with state.
- Violet stamp ink only for real confirmations and the selected state.
- Photos are clipped prints with a paper clip and a handwritten caption.

## Colors

A cool paper palette: teal print, blue pen, violet stamp, and grey pencil on white.

### Primary

- **Letterhead Teal** (letterhead): the printed voice of the clinic. Wordmark, double rules, primary buttons, slip text at rest, the active service key chip, the date block on a highlighted visit.
- **Deep Letterhead** (letterhead-deep): display lines and headings on the sheet, fee table figures, and the hover state of primary buttons.
- **Letterhead Wash** (letterhead-soft): soft fill for nav hover, the active app nav item, the date block on ordinary visit entries, and info badges such as "Booked in chat".

### Secondary

- **Ballpoint Blue** (ballpoint): the patient's own pen. The request line text and its underline, photo captions, the demo note, the patient's chat bubbles, the text caret and the focus ring.

### Tertiary

- **Stamp Violet** (stamp): rubber-stamp ink. The CONFIRMED stamp, the selected slip, slip hover, the cross in the monogram, the handwritten "closed" on the hours card, and text selection (at 22%).
- **Stamp Wash** (stamp-soft): the fill of a selected slip. Never used on its own.

### Neutral

- **Desk** (desk): the surface behind the sheet. The page background everywhere.
- **Pad Paper** (paper): the sheet itself, mastheads, inputs and outline buttons.
- **Slip White** (slip-white): pure white for slips and clipped prints, so they read as separate paper laid on the pad.
- **Pad Rule** (rule): the ruling lines, default borders and table row lines.
- **Strong Rule** (rule-strong): input borders, unselected chip borders and the scrollbar.
- **Pencil** (pencil): secondary text, hints, legends, table headers, the paper clip's grey family.
- **Ink** (ink): main body text.
- **Muted** (muted): the clinic's chat bubbles, skeletons, outline button hover.
- **Destructive** (destructive) and **Destructive Wash** (destructive-soft): cancel actions, failed messages and form errors.
- **Success** (success): only short plain-text lines next to a stamp, such as "Booked". Never a fill, badge or pill.

### Named Rules

**The Stamp Ink Rule.** Violet means confirmed or chosen. It appears on the stamp, on a selected or hovered slip, and nowhere as decoration. If nothing on the screen is confirmed or chosen, the screen has almost no violet.

**The Two Pens Rule.** Teal is the clinic printing; blue is the patient writing. Text the patient typed or would write is ballpoint blue. Text the clinic says is teal or ink.

## Typography

**Display Font:** Gloock (with Georgia, serif)
**Body Font:** Geist (with system-ui, sans-serif)
**Hand Font:** Kalam (with cursive)

**Character:** A sharp, high-contrast letterhead serif sets the clinic's voice, a clean sans keeps forms and times easy to read, and a loose ballpoint hand carries the patient's words. The three never swap roles.

### Hierarchy

- **Display** (Gloock 400, 2.75rem on phones, 3.75rem on tablets, 5.25rem on desktop; line height 64px, 64px, 96px): the one opening line of the landing page. Max about 13 characters wide per line.
- **Headline** (Gloock 400, 2.25rem rising to 3rem; line height 48px or 64px): section titles on the landing page ("How a booking is written", "Schedule of fees") and page titles in the app ("Hi Demo", "My appointments").
- **Title** (Gloock 400, 1.25rem to 1.875rem): small letterhead headings such as "Upcoming", "Clinic hours" and the step names in the worked example.
- **Body** (Geist 400, 1rem, 32px line height on the pad; 0.875rem in dense app rows): all reading text, form text and slip text. Slip and table figures use tabular numbers.
- **Hand** (Kalam 400, 1.25rem to 1.7rem in the request line, 1.125rem for captions, 1.5rem for pen notes): the patient's words, photo captions, the demo note and short pen lines on the sign-in sheet. Always ballpoint blue, except the handwritten "closed" on the hours card, which is stamp violet.
- **Label** (Geist 600, 0.75rem, 0.14em tracking, uppercase, pencil): functional labels only. Fieldset legends (Morning, Afternoon, Evening), table column heads and the "Family Clinic" line under the wordmark.

### Named Rules

**The 32px Ruling Rule.** The pad is ruled every 32px, one pitch for the whole sheet. Text that sits on the ruling uses line heights that are whole multiples of 32px (32, 64, 96), or 48px where a headline wraps at half pitch. The masthead is 61px plus its 3px double rule, then a 32px info strip, so the first line of the page lands on a rule. New blocks placed straight on the ruling should keep this.

**The Pen Belongs to the Patient Rule.** Kalam is for the patient's own words and for short notes written on the pad: photo captions, the demo note, a pen line beside a headline. Never use it for buttons, navigation, headings, form labels or body copy.

## Layout

The page is a desk with one sheet on it. On the landing page the sheet is centred, max 1280px wide, with 24px of desk around it on tablets and 40px on desktop; on phones the sheet fills the screen. App pages use the same sheet at max 1152px under a sticky letterhead header.

Inside the sheet, side gutters are 20px on phones, 40px on tablets and 56px on desktop. Sections are 64px apart vertically on phones and 96px on desktop, which keeps them on the ruling. Landing sections use a 12-column grid: the first view is 7 columns of display line, request line and slips, beside 5 columns for one clipped photo. The dashboard is a two-column grid with a 400px chat panel on the right from 1024px up.

Slips sit in a grid of 3 columns on phones and 4 from 640px, with an 8px gap. Day slips scroll sideways in a single row with snap points.

**Persuade stance (landing).** Generous and slow. One idea per section, a big letterhead line, one clipped photo, lots of ruled paper showing. The first view must hold a working action (the request line and real slips), not just a promise.

**Operate stance (app).** Dense and direct. The same sheet and ruling, smaller letterhead titles, slips as pickers and visit entries, the chat panel beside the list. No decorative photos in the app pages.

## Elevation & Depth

The system is flat on the sheet and lifted off the desk. The sheet casts one soft shadow onto the desk. Things laid on the sheet (clipped prints, the confirm slip in chat and in the worked example) cast a short, low shadow, like paper resting on paper. Slips at rest have no shadow; they are printed on the pad.

### Shadow Vocabulary

- **Sheet lift** (`box-shadow: 0 1px 0 rgb(15 82 87 / 0.04), 0 18px 40px -18px rgb(10 58 62 / 0.22)`): the pad on the desk. Hours card too.
- **Clipped print** (`box-shadow: 0 22px 45px -22px rgb(10 58 62 / 0.45), 0 2px 6px rgb(10 58 62 / 0.08)`): photos clipped to the sheet.
- **Laid slip** (`box-shadow: 0 12px 24px -18px rgb(10 58 62 / 0.55)`): the booking confirm slip in chat and the worked-example slip.
- **Slip lift on hover** (`box-shadow: 0 10px 20px -12px rgb(91 63 168 / 0.55)`): a landing slip lifts 2px with a faint violet shadow when hovered.
- **Focus ring** (`box-shadow: 0 0 0 2px #fbfcfe, 0 0 0 4px #1f3fbf`): every focusable element, in ballpoint blue.

### Named Rules

**The Paper on Paper Rule.** Only real pieces of paper get a shadow: the sheet, a clipped print, a laid slip. Panels, lists and form groups on the sheet stay flat and use rules or dashed borders instead.

## Shapes

Corners are almost square, like cut paper. Sheets, slips, the chat panel and the date block use a 4px corner. Buttons and inputs use 6px. Fully round shapes are kept for small things: service key chips, chat suggestion chips, the radio dot on a service slip, and the chat launcher.

Borders carry the meaning. A printed double rule (3px double, letterhead teal) marks the masthead, the app header and the start of major landing sections. Thin pad rules divide table rows and list items. Dashed borders (1.5px, letterhead teal at 55%) mean a tear-off slip. A solid border means that slip is chosen or important.

Clipped prints are tilted a little (1.2 degrees right or 1.4 degrees left), framed with 10px of white and held by a drawn steel paper clip.

## Components

### Buttons

Printed and firm, not glossy.

- **Shape:** gently squared (6px).
- **Primary:** letterhead teal fill, paper text, 40px tall with 16px side padding (32px small, 44px large). Hover deepens to deep letterhead.
- **Outline:** paper fill, strong rule border, ink text. Hover fills with muted.
- **Ghost:** no fill; hover fills with muted. Used for Cancel (in destructive red) and the log out icon.
- **Disabled / loading:** 60% opacity; loading shows a small spinner before the label.

### Slips (signature component)

Identical tear-off editions. Every slip is the same object; only the ink tells you its state.

- **At rest:** white paper, 1.5px dashed letterhead-teal border at 55%, 4px corners, tabular numbers, semibold teal time.
- **Hover:** border turns solid stamp violet and text turns violet. Time slips also rise 2px.
- **Selected:** solid violet border, stamp wash fill, violet text. Service slips also fill their round radio dot with violet and a white tick.
- **Disabled (closed day):** 45% opacity, border stays dashed, small "Closed" label.
- **Used for:** next free times on the landing page, day, time and service pickers in booking, and each visit in the appointments list.

### Appointment Entry

A slip that records a visit. Date block on the left (teal wash, or solid teal for the next visit), service name and time in the middle, Reschedule and Cancel on the right. The next visit gets a solid teal border. A confirmed visit shows the violet stamp at 92px instead of a status badge. On phones the stamp sits over the top right corner of the slip.

### Stamp (signature component)

The clinic's rubber stamp: two outer rings, an inner ring, "CARESLOT FAMILY CLINIC · BOOKED BY THE PATIENT" around the edge, and the word CONFIRMED in the middle with an optional date line. Rough ink texture, multiply blend, resting at -11 degrees.

- **Sizes:** 84px in the chat confirm slip, 92px on appointment entries, 118px in the landing worked example.
- **Motion:** it presses in only once, at the moment a booking is confirmed (or when the worked example scrolls into view). Already-confirmed visits show it at rest.

### Chips

- **Service key (landing):** round, 28px tall, white with strong rule border and teal text. Active fills solid teal with paper text. Choosing one reloads the slips for that service.
- **Chat suggestions and time chips:** round, white with a faint teal border and teal text, teal wash on hover.

### Inputs / Fields

- **Style:** paper fill, strong rule border, 6px corners, 40px tall, pencil placeholder.
- **Focus:** border turns ballpoint blue plus the ballpoint focus ring.
- **Error:** destructive red border.
- **Request line (landing):** not a box. A handwritten Kalam line in ballpoint blue on a 2px blue underline, 64px tall, with a teal Send button at the end. Label and hint sit on 32px lines above and below.

### Navigation

- **Landing masthead:** the letterhead itself. Logo on the left, plain teal text links with teal wash on hover, Log in and a primary "Book a visit" button on the right, then a 32px pencil strip with services and opening hours.
- **App header:** sticky, paper at 95% with blur, double rule below. Pencil links that turn teal; the current page gets a teal wash. On phones the links move to a full-width row under the header.

### Chat

- **Clinic avatar:** the stamp-ring monogram in letterhead teal, never a robot icon.
- **Patient bubble:** ballpoint blue fill, white text, rounded with a smaller bottom-right corner.
- **Clinic bubble:** muted fill, ink text, rounded with a smaller bottom-left corner.
- **Confirm slip:** white, 4px corners, pad rule border, laid-slip shadow. Confirm and Change buttons; once booked, "Booked" in success text and the stamp.
- **Connection:** nothing is shown while connected. Only "Connecting…" or "Reconnecting…" in small pencil text with a pulsing dot.
- **Typing:** three pencil dots that fade in turn.
- **Launcher:** a round teal button in the bottom right (48px, 56px from 640px). On the landing page it stays hidden while the request line is on screen. On the phone booking page it is hidden so it never covers the booking button.

### Clipped Photo

A real photo printed on white with a 10px border, tilted slightly, held by a drawn paper clip, with an optional Kalam caption in ballpoint blue under it. Uses the clipped-print shadow.

### Motion and Reduced Motion

All motion uses one ease-out curve (cubic-bezier(.16, 1, .3, 1)) and stays short.

- **Stamp press** (620ms): drops in from 1.45x scale and -24 degrees with a little blur, overshoots to 0.94x, settles at -11 degrees.
- **Ink bloom** (700ms, starts after 180ms): a soft violet spot spreads and fades behind the stamp.
- **Slip lift** (200ms): hover rise of 2px with border and colour change.
- **Typing dots** (1.2s loop): opacity pulse.
- **Launcher and chat panel** (200 to 300ms): fade and small slide or scale.

- **Reduced motion:** when the user asks for less motion, every animation and transition is cut to almost nothing, the ink bloom is not drawn, and the stamp appears already at rest.

## Do's and Don'ts

### Do:

- **Do** put every screen on one ruled sheet over the desk colour, with the ruling at 32px.
- **Do** keep text that sits on the ruling at line heights of 32px, 64px or 96px.
- **Do** show free times, days, services and booked visits as identical dashed slips, and change only the ink and border to show state.
- **Do** use the violet stamp only on a booking that is really confirmed, and press it in only at the moment of confirming.
- **Do** write the patient's words in Kalam, ballpoint blue.
- **Do** show Unsplash photos as clipped prints: white border, slight tilt, paper clip, handwritten caption, and credit the photographers in the footer.
- **Do** use the stamp-ring monogram wherever the clinic speaks in chat.
- **Do** show the chat connection only when it is not online.
- **Do** keep the chat launcher away from the main action; hide it while the landing request line is on screen and on the phone booking page.

### Don't:

- **Don't** use a lucide Bot or robot icon as the chat avatar.
- **Don't** use green status pills. A confirmed visit gets the stamp, not a "Confirmed" badge.
- **Don't** put rounded SaaS cards on the pad. Things on the sheet are slips (4px, dashed) or flat sections split by rules.
- **Don't** let the chat launcher or any floating button cover the primary action.
- **Don't** run photos full-bleed or put a dark scrim and text over them.
- **Don't** use violet for decoration, links or headings. The small cross in the monogram and the handwritten "closed" on the hours card are the only fixed marks in violet outside the stamp and slips.
- **Don't** use Kalam for buttons, navigation, headings, form labels or body copy.
- **Don't** use a teal gradient hero or a row of three feature cards.
