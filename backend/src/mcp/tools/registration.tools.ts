import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { AuthContext } from '../../middleware/auth.middleware.js';
import * as registrationService from '../../services/registration.service.js';
import * as analyticsService from '../../services/analytics.service.js';
import { formatMcpError, formatMcpSuccess } from './event.tools.js';

export function registerRegistrationAndAnalyticsTools(server: McpServer, auth: AuthContext) {
  server.registerTool(
    'get_event_registrations',
    {
      title: 'Get Event Registrations',
      description:
        'Retrieves participant registrations for a specific event owned by the authenticated organizer.',
      inputSchema: {
        event_id: z.string().min(1).describe('The unique EventFlow event ID'),
      },
    },
    async (args) => {
      try {
        const registrations = await registrationService.listRegistrations(auth.organizationId, {
          eventId: args.event_id,
        });
        return formatMcpSuccess(
          `Retrieved ${registrations.length} registration(s) for event ${args.event_id}.`,
          { registrations },
        );
      } catch (err) {
        console.error('[MCP get_event_registrations error]', err);
        return formatMcpError(err);
      }
    },
  );

  server.registerTool(
    'get_event_analytics',
    {
      title: 'Get Event Analytics',
      description:
        'Returns registration counts, remaining capacity, utilization percentage, and offline fee tracking for an event.',
      inputSchema: {
        event_id: z.string().min(1).describe('The unique EventFlow event ID'),
      },
    },
    async (args) => {
      try {
        const analytics = await analyticsService.getEventAnalytics(
          auth.organizationId,
          args.event_id,
        );
        return formatMcpSuccess(
          `Analytics for "${analytics.title}": ${analytics.activeRegistrations}/${analytics.capacity} seats filled (${analytics.utilizationPercent}%).`,
          analytics,
        );
      } catch (err) {
        console.error('[MCP get_event_analytics error]', err);
        return formatMcpError(err);
      }
    },
  );
}
