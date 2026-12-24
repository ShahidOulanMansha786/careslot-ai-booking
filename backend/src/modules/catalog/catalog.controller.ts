import type { Request, Response } from 'express';
import type { AvailabilityQuery } from '@careslot/shared';
import { authOf } from '../../middleware/require-auth';
import { findAppointment } from '../appointments/appointment.repository';
import * as catalogService from './catalog.service';

export async function clinic(req: Request, res: Response) {
  res.json(await catalogService.getClinic(authOf(req)));
}

export async function availability(req: Request, res: Response) {
  const claims = authOf(req);
  const owner = { businessId: claims.businessId, userId: claims.userId };
  const query = req.validated!.query as AvailabilityQuery;
  res.json(
    await catalogService.getAvailability(claims, query, async (id) =>
      Boolean(await findAppointment(owner, id)),
    ),
  );
}
