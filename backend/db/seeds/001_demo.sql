-- Demo data. Safe to run many times (fixed ids + ON CONFLICT DO NOTHING).
-- Demo login: demo@careslot.test / Demo@1234
-- Prices are in the smallest currency unit (paisa): 250000 = Rs 2,500.

BEGIN;

INSERT INTO businesses (id, name, slug, timezone) VALUES
  ('11111111-1111-4111-8111-111111111111', 'CareSlot Family Clinic', 'careslot-clinic', 'Asia/Karachi'),
  ('22222222-2222-4222-8222-222222222222', 'Sunrise Dental', 'sunrise-dental', 'Asia/Karachi')
ON CONFLICT (id) DO NOTHING;

INSERT INTO business_hours (business_id, weekday, opens_at, closes_at) VALUES
  ('11111111-1111-4111-8111-111111111111', 1, '09:00', '17:00'),
  ('11111111-1111-4111-8111-111111111111', 2, '09:00', '17:00'),
  ('11111111-1111-4111-8111-111111111111', 3, '09:00', '17:00'),
  ('11111111-1111-4111-8111-111111111111', 4, '09:00', '17:00'),
  ('11111111-1111-4111-8111-111111111111', 5, '09:00', '17:00'),
  ('11111111-1111-4111-8111-111111111111', 6, '10:00', '14:00'),
  ('22222222-2222-4222-8222-222222222222', 1, '08:00', '16:00'),
  ('22222222-2222-4222-8222-222222222222', 3, '08:00', '16:00'),
  ('22222222-2222-4222-8222-222222222222', 5, '08:00', '16:00')
ON CONFLICT DO NOTHING;

INSERT INTO services (id, business_id, name, description, duration_min, price_cents) VALUES
  ('a0000000-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111',
   'General Checkup', 'Routine health check with a general doctor.', 30, 250000),
  ('a0000000-0000-4000-8000-000000000002', '11111111-1111-4111-8111-111111111111',
   'Dental Cleaning', 'Scale and polish by a dental hygienist.', 45, 400000),
  ('a0000000-0000-4000-8000-000000000003', '11111111-1111-4111-8111-111111111111',
   'Consultation', 'Short talk with a doctor about one concern.', 20, 150000),
  ('a0000000-0000-4000-8000-000000000004', '11111111-1111-4111-8111-111111111111',
   'Vaccination', 'Flu and travel vaccines.', 15, 120000),
  ('a0000000-0000-4000-8000-000000000005', '11111111-1111-4111-8111-111111111111',
   'Eye Exam', 'Vision test and eye health check.', 30, 200000),
  ('b0000000-0000-4000-8000-000000000001', '22222222-2222-4222-8222-222222222222',
   'Teeth Whitening', NULL, 60, 1500000)
ON CONFLICT (id) DO NOTHING;

-- Same email in two clinics is allowed: email is unique per business, not globally.
INSERT INTO users (id, business_id, email, password_hash, full_name, phone, role) VALUES
  ('c0000000-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111',
   'demo@careslot.test', '$2b$10$T4vdQxeG.tDj8Oq8x8/4VehpGzotVPBD4btTmFChYZJex3R.PuW7y',
   'Demo Patient', '+1 555 0100', 'patient'),
  ('c0000000-0000-4000-8000-000000000002', '11111111-1111-4111-8111-111111111111',
   'staff@careslot.test', '$2b$10$T4vdQxeG.tDj8Oq8x8/4VehpGzotVPBD4btTmFChYZJex3R.PuW7y',
   'Front Desk', NULL, 'staff'),
  ('c0000000-0000-4000-8000-000000000003', '22222222-2222-4222-8222-222222222222',
   'demo@careslot.test', '$2b$10$T4vdQxeG.tDj8Oq8x8/4VehpGzotVPBD4btTmFChYZJex3R.PuW7y',
   'Demo Patient', NULL, 'patient')
ON CONFLICT (id) DO NOTHING;

INSERT INTO chat_sessions (id, business_id, user_id, title, status, booking_draft, last_message_at) VALUES
  ('d0000000-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111',
   'c0000000-0000-4000-8000-000000000001', 'Checkup booking', 'closed',
   '{"service": "General Checkup", "date": null, "time": null}', now() - interval '8 days')
ON CONFLICT (id) DO NOTHING;

INSERT INTO chat_messages (id, session_id, role, content, created_at) VALUES
  ('e0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000001', 'user',
   'Hi, I need a general checkup next Monday morning', now() - interval '8 days 2 minutes'),
  ('e0000000-0000-4000-8000-000000000002', 'd0000000-0000-4000-8000-000000000001', 'assistant',
   'Sure! Next Monday I have 9:00, 9:30 and 10:00 free. Which one works for you?', now() - interval '8 days 1 minute'),
  ('e0000000-0000-4000-8000-000000000003', 'd0000000-0000-4000-8000-000000000001', 'user',
   '10:00 please', now() - interval '8 days')
ON CONFLICT (id) DO NOTHING;

-- Times are relative to "now" so the demo always has upcoming and past bookings.
-- date_trunc('week', ...) is Monday 00:00 of this week in clinic time (Asia/Karachi).
INSERT INTO appointments
  (id, business_id, user_id, service_id, chat_session_id, starts_at, ends_at, status, source, notes, cancelled_at)
VALUES
  ('f0000000-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111',
   'c0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001',
   'd0000000-0000-4000-8000-000000000001',
   (date_trunc('week', now() AT TIME ZONE 'Asia/Karachi') + interval '7 days 10 hours') AT TIME ZONE 'Asia/Karachi',
   (date_trunc('week', now() AT TIME ZONE 'Asia/Karachi') + interval '7 days 10 hours 30 minutes') AT TIME ZONE 'Asia/Karachi',
   'confirmed', 'chat', NULL, NULL),
  ('f0000000-0000-4000-8000-000000000002', '11111111-1111-4111-8111-111111111111',
   'c0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002', NULL,
   (date_trunc('week', now() AT TIME ZONE 'Asia/Karachi') + interval '8 days 14 hours') AT TIME ZONE 'Asia/Karachi',
   (date_trunc('week', now() AT TIME ZONE 'Asia/Karachi') + interval '8 days 14 hours 45 minutes') AT TIME ZONE 'Asia/Karachi',
   'confirmed', 'form', 'Sensitive gums', NULL),
  ('f0000000-0000-4000-8000-000000000003', '11111111-1111-4111-8111-111111111111',
   'c0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000003', NULL,
   (date_trunc('week', now() AT TIME ZONE 'Asia/Karachi') - interval '5 days' + interval '11 hours') AT TIME ZONE 'Asia/Karachi',
   (date_trunc('week', now() AT TIME ZONE 'Asia/Karachi') - interval '5 days' + interval '11 hours 20 minutes') AT TIME ZONE 'Asia/Karachi',
   'completed', 'form', NULL, NULL),
  ('f0000000-0000-4000-8000-000000000004', '11111111-1111-4111-8111-111111111111',
   'c0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000004', NULL,
   (date_trunc('week', now() AT TIME ZONE 'Asia/Karachi') + interval '9 days 9 hours') AT TIME ZONE 'Asia/Karachi',
   (date_trunc('week', now() AT TIME ZONE 'Asia/Karachi') + interval '9 days 9 hours 15 minutes') AT TIME ZONE 'Asia/Karachi',
   'cancelled', 'chat', NULL, now() - interval '1 day')
ON CONFLICT (id) DO NOTHING;

COMMIT;
