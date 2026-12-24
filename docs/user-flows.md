# User Flows

How a patient moves through the app, screen by screen. Editable sources are in [diagrams/](diagrams/).

## 1. From first visit to first booking

![First visit](diagrams/flow-first-visit.png)

## 2. Book by chat

![Book by chat](diagrams/flow-book-by-chat.png)

## 3. Form fallback

![Form fallback](diagrams/flow-form-fallback.png)

## 4. Manage appointments

![Manage appointments](diagrams/flow-manage.png)

## 5. Problems and how the app handles them

![Problems](diagrams/flow-problems.png)

## 6. Screens

| Screen                                  | What the patient sees                                                                         |
| --------------------------------------- | --------------------------------------------------------------------------------------------- |
| **Landing** `/`                         | Clinic info, services, "Book now" button, chat widget in the corner.                          |
| **Sign up / Log in**                    | Short forms, errors next to each field, link to switch between them.                          |
| **Dashboard** `/dashboard`              | Next appointment at the top, upcoming list, chat panel on the right (bottom sheet on mobile). |
| **My appointments** `/appointments`     | Full list with filters, reschedule and cancel.                                                |
| **New appointment** `/appointments/new` | The booking form, for patients who prefer not to chat.                                        |
