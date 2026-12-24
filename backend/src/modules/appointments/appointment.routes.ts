import { Router } from 'express';
import {
  createAppointmentSchema,
  idParamSchema,
  listAppointmentsQuerySchema,
  rescheduleAppointmentSchema,
} from '@careslot/shared';
import { requireAuth } from '../../middleware/require-auth';
import { validate } from '../../middleware/validate';
import * as controller from './appointment.controller';

export const appointmentRouter = Router();

appointmentRouter.use(requireAuth);

appointmentRouter.post('/', validate({ body: createAppointmentSchema }), controller.create);
appointmentRouter.get('/', validate({ query: listAppointmentsQuerySchema }), controller.list);
appointmentRouter.get('/:id', validate({ params: idParamSchema }), controller.get);
appointmentRouter.patch(
  '/:id',
  validate({ params: idParamSchema, body: rescheduleAppointmentSchema }),
  controller.reschedule,
);
appointmentRouter.post('/:id/cancel', validate({ params: idParamSchema }), controller.cancel);
