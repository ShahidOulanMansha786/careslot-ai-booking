import { Router } from 'express';
import { idParamSchema, sendMessageSchema } from '@careslot/shared';
import { chatLimiter } from '../../middleware/rate-limit';
import { requireAuth } from '../../middleware/require-auth';
import { validate } from '../../middleware/validate';
import * as controller from './chat.controller';

export const chatRouter = Router();

chatRouter.use(requireAuth);

chatRouter.get('/session', controller.current);
chatRouter.get('/sessions', controller.list);
chatRouter.post('/sessions', controller.create);
chatRouter.get('/sessions/:id/messages', validate({ params: idParamSchema }), controller.messages);
chatRouter.post(
  '/sessions/:id/messages',
  chatLimiter,
  validate({ params: idParamSchema, body: sendMessageSchema }),
  controller.send,
);
