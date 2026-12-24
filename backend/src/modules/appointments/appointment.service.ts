import {
  BOOKING_WINDOW_DAYS,
  SLOT_STEP_MINUTES,
  type Appointment,
  type AppointmentPage,
  type CreateAppointmentData,
  type ListAppointmentsQuery,
  type Service,
} from '@careslot/shared';
import { AppError } from '../../lib/app-error';
import { PG, pgErrorOf } from '../../lib/pg-errors';
import type { SessionClaims } from '../../lib/session';
import { businessTimezone, requireService } from '../catalog/catalog.service';
import { fitsOpeningHours } from '../catalog/catalog.repository';
import { emitToUser } from '../chat/chat-events';
import { recordChatBooking } from '../chat/chat.service';
import { logger } from '../../lib/logger';
import * as repo from './appointment.repository';

const DAY_MS = 86_400_000;

function ownerOf(claims: SessionClaims) {
  return { businessId: claims.businessId, userId: claims.userId };
}

function slotTaken() {
  return new AppError(
    409,
    'SLOT_TAKEN',
    'Sorry, this time was just booked. Please pick another one.',
  );
}

// Every rule is checked here even for times that came from the slot list or the AI,
// because the client (or the model) can always send something else.
async function assertBookable(claims: SessionClaims, service: Service, startsAt: Date) {
  const now = Date.now();
  if (startsAt.getTime() <= now) {
    throw new AppError(
      422,
      'SLOT_IN_PAST',
      'This time has already passed. Please pick a later one.',
    );
  }
  if (startsAt.getTime() > now + BOOKING_WINDOW_DAYS * DAY_MS) {
    throw new AppError(
      422,
      'SLOT_TOO_FAR',
      `You can book up to ${BOOKING_WINDOW_DAYS} days ahead.`,
    );
  }
  const fits = await fitsOpeningHours({
    businessId: claims.businessId,
    timezone: await businessTimezone(claims.businessId),
    startsAt: startsAt.toISOString(),
    durationMin: service.durationMin,
    stepMin: SLOT_STEP_MINUTES,
  });
  if (!fits) {
    throw new AppError(
      422,
      'OUTSIDE_HOURS',
      'This time is not available. Please pick one of the free times.',
    );
  }
}

function endOf(startsAt: Date, service: Service) {
  return new Date(startsAt.getTime() + service.durationMin * 60_000).toISOString();
}

export async function createAppointment(
  claims: SessionClaims,
  input: CreateAppointmentData,
): Promise<Appointment> {
  const service = await requireService(claims.businessId, input.serviceId);
  const startsAt = new Date(input.startsAt);
  await assertBookable(claims, service, startsAt);

  if (
    input.chatSessionId &&
    !(await repo.chatSessionBelongsTo(ownerOf(claims), input.chatSessionId))
  ) {
    throw AppError.notFound('Chat not found.');
  }

  try {
    const appointment = await repo.insertAppointment({
      ...ownerOf(claims),
      serviceId: service.id,
      startsAt: startsAt.toISOString(),
      endsAt: endOf(startsAt, service),
      source: input.source,
      notes: input.notes,
      chatSessionId: input.chatSessionId,
    });
    emitToUser(claims.userId, 'booking:confirmed', {
      sessionId: input.chatSessionId,
      appointment,
    });
    if (input.chatSessionId) {
      // The booking already succeeded; a failed chat note must not turn it into an error
      await recordChatBooking(
        input.chatSessionId,
        appointment,
        await businessTimezone(claims.businessId),
      ).catch((err) => logger.warn({ err }, 'could not post booking to chat'));
    }
    return appointment;
  } catch (err) {
    if (pgErrorOf(err).code === PG.EXCLUSION_VIOLATION) throw slotTaken();
    throw err;
  }
}

export async function getAppointment(claims: SessionClaims, id: string): Promise<Appointment> {
  const appointment = await repo.findAppointment(ownerOf(claims), id);
  if (!appointment) throw AppError.notFound('Appointment not found.');
  return appointment;
}

export async function rescheduleAppointment(
  claims: SessionClaims,
  id: string,
  newStart: string,
): Promise<Appointment> {
  const current = await getAppointment(claims, id);
  if (
    !['pending', 'confirmed'].includes(current.status) ||
    Date.parse(current.startsAt) <= Date.now()
  ) {
    throw new AppError(409, 'NOT_CANCELLABLE', 'Only upcoming appointments can be moved.');
  }
  const service = await requireService(claims.businessId, current.service.id);
  const startsAt = new Date(newStart);
  await assertBookable(claims, service, startsAt);

  try {
    await repo.updateTimes(ownerOf(claims), id, startsAt.toISOString(), endOf(startsAt, service));
  } catch (err) {
    if (pgErrorOf(err).code === PG.EXCLUSION_VIOLATION) throw slotTaken();
    throw err;
  }
  return getAppointment(claims, id);
}

export async function cancelAppointment(claims: SessionClaims, id: string): Promise<Appointment> {
  await getAppointment(claims, id);
  const cancelled = await repo.markCancelled(ownerOf(claims), id);
  if (!cancelled) {
    throw new AppError(409, 'NOT_CANCELLABLE', 'This appointment can no longer be cancelled.');
  }
  return getAppointment(claims, id);
}

function encodeCursor(a: Appointment) {
  return Buffer.from(`${a.startsAt}|${a.id}`).toString('base64url');
}

function decodeCursor(cursor: string) {
  const [startsAt, id] = Buffer.from(cursor, 'base64url').toString().split('|');
  if (!startsAt || !id || Number.isNaN(Date.parse(startsAt)) || !/^[0-9a-f-]{36}$/i.test(id)) {
    throw new AppError(400, 'VALIDATION_FAILED', 'Invalid page cursor.');
  }
  return { startsAt, id };
}

export async function listAppointments(
  claims: SessionClaims,
  query: ListAppointmentsQuery,
): Promise<AppointmentPage> {
  const rows = await repo.listAppointments(ownerOf(claims), {
    scope: query.scope,
    limit: query.limit + 1,
    after: query.cursor ? decodeCursor(query.cursor) : undefined,
  });
  const items = rows.slice(0, query.limit);
  const hasMore = rows.length > query.limit;
  return { items, nextCursor: hasMore ? encodeCursor(items[items.length - 1]!) : null };
}
