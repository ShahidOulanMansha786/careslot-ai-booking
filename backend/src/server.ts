import { createServer } from 'node:http';
import { createApp } from './app';
import { env } from './config/env';
import { pool } from './db/pool';
import { logger } from './lib/logger';
import { createLlmProvider } from './ai/provider';
import { createBookingAssistant } from './modules/chat/booking-assistant';
import { setAssistant } from './modules/chat/chat.service';
import { attachSocketServer } from './socket/socket-server';

const llm = createLlmProvider();
setAssistant(createBookingAssistant(llm));
logger.info(
  llm
    ? `AI assistant: ${llm.name} (${llm.model})`
    : 'AI assistant: off (no API key), chat uses the form',
);

const server = createServer(createApp());
const io = attachSocketServer(server);

server.listen(env.PORT, () => {
  logger.info(`API listening on http://localhost:${env.PORT}`);
});

const shutdown = (signal: string) => {
  logger.info(`${signal} received, shutting down`);
  io.close();
  server.close(() => pool.end().finally(() => process.exit(0)));
  setTimeout(() => process.exit(1), 10_000).unref();
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
