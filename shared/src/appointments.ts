import { z } from 'zod';

export const SLOT_STEP_MINUTES = 15;
export const BOOKING_WINDOW_DAYS = 60;

export const APPOINTMENT_STATUSES = ['pending', 'confirmed', 'cancelled', 'completed'] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];
export type AppointmentSource = 'chat' | 'form';

export interface Service {
  id: string;
  name: string;
  description: string | null;
  durationMin: number;
  priceCents: number;
}

export interface OpeningHours {
  weekday: number;
  opensAt: string;
  closesAt: string;
}

export interface ClinicInfo {
  timezone: string;
  currency: string;
  hours: OpeningHours[];
  services: Service[];
}

export interface Slot {
  startsAt: string;
  time: string;
}

export interface Availability {
  date: string;
  closed: boolean;
  slots: Slot[];
}

export interface Appointment {
  id: string;
  service: { id: string; name: string; durationMin: number; priceCents: number };
  startsAt: string;
  endsAt: string;
  status: AppointmentStatus;
  source: AppointmentSource;
  notes: string | null;
  createdAt: string;
}

export interface AppointmentPage {
  items: Appointment[];
  nextCursor: string | null;
}

const uuid = z.uuid('Choose a valid option');
export const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use the format YYYY-MM-DD');
const isoDateTime = z.iso.datetime({ offset: true, message: 'Choose a valid time' });

export const availabilityQuerySchema = z.object({
  serviceId: uuid,
  date: isoDate,
  excludeId: uuid.optional(),
});

export type AvailabilityQuery = z.output<typeof availabilityQuerySchema>;

export const createAppointmentSchema = z.object({
  serviceId: uuid,
  startsAt: isoDateTime,
  notes: z.string().trim().max(500, 'Keep notes under 500 characters').optional(),
  source: z.enum(['chat', 'form']).default('form'),
  chatSessionId: uuid.optional(),
});

export const rescheduleAppointmentSchema = z.object({
  startsAt: isoDateTime,
});

export const listAppointmentsQuerySchema = z.object({
  scope: z.enum(['upcoming', 'past', 'cancelled']).default('upcoming'),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  cursor: z.string().max(200).optional(),
});

export const idParamSchema = z.object({ id: uuid });

export type CreateAppointmentInput = z.input<typeof createAppointmentSchema>;
export type CreateAppointmentData = z.output<typeof createAppointmentSchema>;
export type ListAppointmentsQuery = z.output<typeof listAppointmentsQuerySchema>;
export type AppointmentScope = ListAppointmentsQuery['scope'];

export interface PublicClinic extends ClinicInfo {
  name: string;
}

export interface NextFreeSlots {
  serviceId: string;
  date: string | null;
  slots: Slot[];
}

export const publicNextSlotsQuerySchema = z.object({ serviceId: uuid.optional() });
