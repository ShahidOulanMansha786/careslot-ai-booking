import {
  type AvailabilityQuery,
  BOOKING_WINDOW_DAYS,
  SLOT_STEP_MINUTES,
  type Availability,
  type ClinicInfo,
  type Service,
} from '@careslot/shared';
import { AppError } from '../../lib/app-error';
import type { SessionClaims } from '../../lib/session';
import { findBusinessById } from '../businesses/business.repository';
import * as catalog from './catalog.repository';

async function requireBusiness(businessId: string) {
  const business = await findBusinessById(businessId);
  if (!business) throw AppError.notFound('Clinic not found.');
  return business;
}

export async function businessTimezone(businessId: string): Promise<string> {
  return (await requireBusiness(businessId)).timezone;
}

export async function requireService(businessId: string, serviceId: string): Promise<Service> {
  const service = await catalog.findActiveService(businessId, serviceId);
  if (!service) {
    throw new AppError(422, 'INVALID_SERVICE', 'This service is not available.', {
      serviceId: ['Choose a service from the list'],
    });
  }
  return service;
}

export async function getClinic(claims: SessionClaims): Promise<ClinicInfo> {
  const [business, hours, services] = await Promise.all([
    requireBusiness(claims.businessId),
    catalog.listOpeningHours(claims.businessId),
    catalog.listServices(claims.businessId),
  ]);
  return { timezone: business.timezone, currency: business.currency, hours, services };
}

function daysFromToday(date: string): number {
  const today = new Date().toISOString().slice(0, 10);
  return Math.round((Date.parse(date) - Date.parse(today)) / 86_400_000);
}

export async function getAvailability(
  claims: SessionClaims,
  query: AvailabilityQuery,
  ownsAppointment: (id: string) => Promise<boolean> = async () => false,
): Promise<Availability> {
  const offset = daysFromToday(query.date);
  if (Number.isNaN(offset)) {
    throw new AppError(400, 'VALIDATION_FAILED', 'Invalid date.', { date: ['Invalid date'] });
  }
  if (offset < -1 || offset > BOOKING_WINDOW_DAYS) {
    return { date: query.date, closed: false, slots: [] };
  }

  const [service, timezone, hours] = await Promise.all([
    requireService(claims.businessId, query.serviceId),
    businessTimezone(claims.businessId),
    catalog.listOpeningHours(claims.businessId),
  ]);

  const weekday = new Date(`${query.date}T12:00:00Z`).getUTCDay();
  if (!hours.some((h) => h.weekday === weekday)) {
    return { date: query.date, closed: true, slots: [] };
  }

  const slots = await catalog.findFreeSlots({
    businessId: claims.businessId,
    timezone,
    date: query.date,
    durationMin: service.durationMin,
    stepMin: SLOT_STEP_MINUTES,
    excludeAppointmentId:
      query.excludeId && (await ownsAppointment(query.excludeId)) ? query.excludeId : undefined,
  });
  return { date: query.date, closed: false, slots };
}
