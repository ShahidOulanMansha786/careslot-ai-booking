import type { Request, Response } from 'express';
import type { SendMessageInput } from '@careslot/shared';
import { authOf } from '../../middleware/require-auth';
import * as chatService from './chat.service';

const idOf = (req: Request) => (req.validated!.params as { id: string }).id;

export async function current(req: Request, res: Response) {
  res.json(await chatService.currentSession(authOf(req)));
}

export async function create(req: Request, res: Response) {
  res.status(201).json(await chatService.newSession(authOf(req)));
}

export async function list(req: Request, res: Response) {
  res.json(await chatService.listSessions(authOf(req)));
}

export async function messages(req: Request, res: Response) {
  res.json(await chatService.history(authOf(req), idOf(req)));
}

export async function send(req: Request, res: Response) {
  const input = req.validated!.body as SendMessageInput;
  res.status(201).json(await chatService.sendMessageAndWait(authOf(req), idOf(req), input));
}
