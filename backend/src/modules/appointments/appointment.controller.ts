import type { Request, Response } from 'express';
import type { CreateAppointmentData, ListAppointmentsQuery } from '@careslot/shared';
import { authOf } from '../../middleware/require-auth';
import * as service from './appointment.service';

const idOf = (req: Request) => (req.validated!.params as { id: string }).id;

export async function create(req: Request, res: Response) {
  const appointment = await service.createAppointment(
    authOf(req),
    req.validated!.body as CreateAppointmentData,
  );
  req.log.info({ appointmentId: appointment.id, source: appointment.source }, 'appointment booked');
  res.status(201).json(appointment);
}

export async function list(req: Request, res: Response) {
  res.json(
    await service.listAppointments(authOf(req), req.validated!.query as ListAppointmentsQuery),
  );
}

export async function get(req: Request, res: Response) {
  res.json(await service.getAppointment(authOf(req), idOf(req)));
}

export async function reschedule(req: Request, res: Response) {
  const { startsAt } = req.validated!.body as { startsAt: string };
  res.json(await service.rescheduleAppointment(authOf(req), idOf(req), startsAt));
}

export async function cancel(req: Request, res: Response) {
  const appointment = await service.cancelAppointment(authOf(req), idOf(req));
  req.log.info({ appointmentId: appointment.id }, 'appointment cancelled');
  res.json(appointment);
}
