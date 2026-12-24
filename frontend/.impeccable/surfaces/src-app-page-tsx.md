---
version: 1
slug: 'src-app-page-tsx'
primary_target: 'src/app/page.tsx'
related_targets: ['src/app/(app)/dashboard/page.tsx', 'src/app/(auth)/login/page.tsx']
---

# Surface brief: CareSlot public site and patient app

Scope: landing page `/` (Persuade), plus login, signup, dashboard, appointments, booking form and chat (Operate) in the same world.
Audience: patients of CareSlot Family Clinic, mostly on phones. Job: book a visit in under a minute. Proof: real services, PKR prices, opening hours, live free times. No invented reviews, doctors or stats.

## Direction contract

THESIS: Every booking is written on the clinic's own letterhead pad and only becomes real when the violet stamp lands. Refuses the category default: teal gradient hero, doctor stock photo, three feature cards.

OWN-WORLD: Cool pad-white paper with pale blue ruling at one 32px pitch; masthead and display set in a sharp-serif letterhead face in deep clinic teal; a ballpoint-blue handwritten hand for the patient's own words; violet rubber-stamp ink as the only loud colour, used only for confirmations and the active state. Free times are identical dashed tear-off slips. Photos are clipped to the sheet, never full-bleed.

STORY: The visitor sees the clinic's real pad, writes a request in their own words, sees real next free times as slips, and understands nothing is booked until they confirm. They sign up or log in from the slip they tapped.

FIRST VIEWPORT: The viewport is one letterhead sheet. Masthead across the top as navigation (name, services, hours, log in, Book a visit). Left 7/12: display line "Book your visit in one message." on the ruling, a working request line in the handwritten hand, then a row of real next free-time slips from the public availability endpoint. Right 5/12: a real clinic photograph clipped to the sheet with an ink caption. The primary action is the request line plus the slips.

FORM: Clinic letterhead pad, candidate 3 of 7 on the ordered list; seed:67e1144a15bbfb98. Signature interaction: the violet CONFIRMED stamp lands with a short press and ink spread when a booking is confirmed (chat card and booked cards). Raises kept: newest ink darkest; picking a service dims slots it cannot fit; one ruling pitch masthead to footer; slips as identical editions where only ink marks state; a service key that highlights its slots.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
