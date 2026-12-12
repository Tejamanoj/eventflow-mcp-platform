import { createApp } from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`EventFlow backend listening on port ${env.PORT}`);
  console.log(`Health check: http://localhost:${env.PORT}/health`);
  console.log(`Remote MCP endpoint: http://localhost:${env.PORT}/mcp`);
});

async function shutdown(signal: string) {
  console.log(`Received ${signal}. Closing server gracefully...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
