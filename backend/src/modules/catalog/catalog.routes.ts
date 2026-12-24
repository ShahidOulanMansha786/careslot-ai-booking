import { Router } from 'express';
import { availabilityQuerySchema, publicNextSlotsQuerySchema } from '@careslot/shared';
import { requireAuth } from '../../middleware/require-auth';
import { validate } from '../../middleware/validate';
import * as controller from './catalog.controller';

export const catalogRouter = Router();

catalogRouter.get('/clinic', requireAuth, controller.clinic);
catalogRouter.get(
  '/availability',
  requireAuth,
  validate({ query: availabilityQuerySchema }),
  controller.availability,
);

// Public, read-only: the landing page shows real services and next free times
catalogRouter.get('/public/clinic', controller.publicClinic);
catalogRouter.get(
  '/public/next-slots',
  validate({ query: publicNextSlotsQuerySchema }),
  controller.publicNextSlots,
);
