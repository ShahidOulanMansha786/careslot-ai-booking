import type { NextFreeSlots, PublicClinic } from '@careslot/shared';
import { env } from '../../config/env';
import { AppError } from '../../lib/app-error';
import { nextOpenDays } from '../../lib/clinic-time';
import type { SessionClaims } from '../../lib/session';
import { findBusinessBySlug } from '../businesses/business.repository';
import * as catalog from './catalog.repository';
import { getAvailability } from './catalog.service';

const PUBLIC_SLOT_COUNT = 8;
const DAYS_TO_SEARCH = 7;

// The public site shows the default clinic's real services, hours and next free times.
// Nothing here is personal: booking itself still needs an account.
async function defaultClinic() {
  const business = await findBusinessBySlug(env.DEFAULT_BUSINESS_SLUG);
  if (!business) throw AppError.notFound('Clinic not found.');
  return business;
}

export async function publicClinic(): Promise<PublicClinic> {
  const business = await defaultClinic();
  const [hours, services] = await Promise.all([
    catalog.listOpeningHours(business.id),
    catalog.listServices(business.id),
  ]);
  return {
    name: business.name,
    timezone: business.timezone,
    currency: business.currency,
    hours,
    services,
  };
}

export async function nextFreeSlots(serviceId?: string): Promise<NextFreeSlots> {
  const business = await defaultClinic();
  const services = await catalog.listServices(business.id);
  const service = serviceId ? services.find((s) => s.id === serviceId) : services[0];
  if (!service) {
    throw new AppError(422, 'INVALID_SERVICE', 'This service is not available.');
  }
  const hours = await catalog.listOpeningHours(business.id);
  const claims: SessionClaims = { businessId: business.id, userId: '', role: 'patient' };

  for (const date of nextOpenDays(hours, business.timezone, DAYS_TO_SEARCH)) {
    const { slots } = await getAvailability(claims, { serviceId: service.id, date });
    if (slots.length > 0) {
      return { serviceId: service.id, date, slots: slots.slice(0, PUBLIC_SLOT_COUNT) };
    }
  }
  return { serviceId: service.id, date: null, slots: [] };
}
