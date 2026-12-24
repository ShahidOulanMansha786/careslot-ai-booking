import { Router } from 'express';
import { availabilityQuerySchema } from '@careslot/shared';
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
