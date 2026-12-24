# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Patients of a single clinic, CareSlot Family Clinic in Pakistan. They want to book, move or cancel a visit quickly, often from a phone, without calling the front desk. Many write in English mixed with Roman Urdu.

## Product Purpose

A clinic's own booking site. Patients describe what they need in a chat, see real free times, and confirm a visit in under a minute. A simple form is always there as an alternative. Success: a patient goes from landing to a confirmed appointment with no help.

## Positioning

Booking by conversation that never guesses: the assistant only reads the request, while every time offered comes from the clinic's real calendar, and nothing is booked until the patient taps Confirm.

## Operating Context

- Clinic time zone Asia/Karachi; prices in PKR.
- Opening hours: Mon–Fri 09:00–17:00, Sat 10:00–14:00, Sun closed.
- Services: Consultation (20 min, Rs 1,500), Dental Cleaning (45 min, Rs 4,000), Eye Exam (30 min, Rs 2,000), General Checkup (30 min, Rs 2,500), Vaccination (15 min, Rs 1,200).
- Built for a technical assessment; reviewers will try the live demo with the demo account.

## Capabilities and Constraints

- Sign up / log in (httpOnly cookie session); demo account demo@careslot.test / Demo@1234.
- AI chat booking (Groq) with time chips, suggestion chips, confirm card and form fallback; real-time over Socket.IO.
- Booking form, dashboard with upcoming visits, appointments list with reschedule and cancel.
- Next.js 16 frontend only; all data comes from the Express API.
- Booking needs an account; visitors who are not logged in are asked to sign up first.

## Brand Commitments

- Name: CareSlot. Product name used in UI: "CareSlot Family Clinic".
- Must feel premium and human, not AI-generated or templated (user requirement).
- Real photography required, sourced from free-license stock (Unsplash/Pexels), stored in the repo.

## Evidence on Hand

- Real facts only: services, prices, opening hours, how booking works.
- No testimonials, ratings, patient counts, doctor names or awards exist. Do not invent them.

## Product Principles

1. Booking in under a minute, on a phone.
2. Honest by design: only real times, real prices, nothing booked without the patient's confirmation.
3. The chat is the fast path; the form is always one tap away.
4. Calm and trustworthy, like a good clinic reception.

## Accessibility & Inclusion

WCAG 2.1 AA. Mostly phone users; large tap targets, readable type, works with keyboard and screen readers, respects reduced motion.
