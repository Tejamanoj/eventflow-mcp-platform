import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { ActivitySource } from '@prisma/client';
import { z } from 'zod';
import { AuthContext } from '../../middleware/auth.middleware.js';
import * as sessionService from '../../services/session.service.js';
import { formatMcpError, formatMcpSuccess } from './event.tools.js';

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

export function registerSessionTools(server: McpServer, auth: AuthContext) {
  const actor = {
    userId: auth.userId,
    organizationId: auth.organizationId,
    source: ActivitySource.MCP,
  };

  server.registerTool(
    'create_event_session',
    {
      title: 'Create Event Session',
      description:
        'Adds a scheduled session with speaker and start/end times to an existing event.',
      inputSchema: {
        event_id: z.string().min(1).describe('The unique EventFlow event ID'),
        session_title: z.string().min(2).max(160).describe('Title of the session'),
        description: z.string().min(3).max(2000).describe('Session agenda or description'),
        start_time: z.string().regex(timeRegex).describe('Session start time in 24h HH:MM format'),
        end_time: z.string().regex(timeRegex).describe('Session end time in 24h HH:MM format'),
        speaker: z.string().min(2).max(120).describe('Speaker or host name'),
      },
    },
    async (args) => {
      try {
        const session = await sessionService.createEventSession(actor, args.event_id, {
          title: args.session_title,
          description: args.description,
          startTime: args.start_time,
          endTime: args.end_time,
          speaker: args.speaker,
        });
        return formatMcpSuccess(`Added session "${session.title}" (${session.startTime}-${session.endTime}).`, session);
      } catch (err) {
        console.error('[MCP create_event_session error]', err);
        return formatMcpError(err);
      }
    },
  );
}
