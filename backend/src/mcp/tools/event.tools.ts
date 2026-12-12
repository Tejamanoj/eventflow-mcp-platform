import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { ActivitySource, EventStatus } from '@prisma/client';
import { z } from 'zod';
import { AuthContext } from '../../middleware/auth.middleware.js';
import { AppError } from '../../middleware/error.middleware.js';
import * as eventService from '../../services/event.service.js';

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

export function formatMcpSuccess(message: string, data: unknown) {
  return {
    content: [
      {
        type: 'text' as const,
        text: `${message}\n\n${JSON.stringify({ success: true, data }, null, 2)}`,
      },
    ],
  };
}

export function formatMcpError(err: unknown) {
  if (err instanceof AppError) {
    return {
      isError: true,
      content: [
        {
          type: 'text' as const,
          text: JSON.stringify(
            {
              success: false,
              code: err.code,
              message: err.message,
              ...(err.details ? { details: err.details } : {}),
            },
            null,
            2,
          ),
        },
      ],
    };
  }

  const message = err instanceof Error ? err.message : 'Unexpected MCP tool error';
  return {
    isError: true,
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify({ success: false, code: 'INTERNAL_ERROR', message }, null, 2),
      },
    ],
  };
}

export function registerEventTools(server: McpServer, auth: AuthContext) {
  const actor = {
    userId: auth.userId,
    organizationId: auth.organizationId,
    source: ActivitySource.MCP,
  };

  server.registerTool(
    'create_event',
    {
      title: 'Create Event',
      description:
        'Creates a new event in the authenticated organizer account. Defaults to DRAFT unless status is set to PUBLISHED.',
      inputSchema: {
        title: z.string().min(3).max(160).describe('Event title'),
        description: z.string().min(10).max(5000).describe('Detailed event description'),
        category: z
          .string()
          .min(2)
          .max(60)
          .describe('Event category, e.g. Hackathon, Workshop, Conference, Meetup'),
        date: z.string().describe('Event date in YYYY-MM-DD or ISO-8601 format'),
        start_time: z.string().regex(timeRegex).describe('Start time in 24h HH:MM format, e.g. 09:00'),
        end_time: z.string().regex(timeRegex).describe('End time in 24h HH:MM format, e.g. 18:00'),
        venue: z.string().min(2).max(250).describe('Physical venue or online meeting location'),
        registration_deadline: z
          .string()
          .describe('Registration deadline date in YYYY-MM-DD or ISO-8601 format'),
        capacity: z.number().int().min(1).max(100000).describe('Maximum number of participants'),
        registration_fee: z
          .number()
          .int()
          .min(0)
          .max(1000000)
          .describe('Registration fee in INR (0 for free events)'),
        status: z
          .enum(['DRAFT', 'PUBLISHED'])
          .optional()
          .describe('Optional initial status (defaults to DRAFT)'),
        banner_url: z.string().url().optional().describe('Optional event banner image URL'),
      },
    },
    async (args) => {
      try {
        const created = await eventService.createEvent(actor, {
          title: args.title,
          description: args.description,
          category: args.category,
          date: args.date,
          startTime: args.start_time,
          endTime: args.end_time,
          venue: args.venue,
          registrationDeadline: args.registration_deadline,
          capacity: args.capacity,
          registrationFeeInr: args.registration_fee,
          bannerUrl: args.banner_url ?? null,
          status: args.status === 'PUBLISHED' ? EventStatus.PUBLISHED : EventStatus.DRAFT,
        });
        return formatMcpSuccess(`Created event "${created.title}" (ID: ${created.id}).`, created);
      } catch (err) {
        console.error('[MCP create_event error]', err);
        return formatMcpError(err);
      }
    },
  );

  server.registerTool(
    'get_events',
    {
      title: 'List Events',
      description:
        'Retrieves all events belonging to the authenticated organizer, optionally filtered by status or category.',
      inputSchema: {
        status: z
          .enum(['DRAFT', 'PUBLISHED', 'CANCELLED'])
          .optional()
          .describe('Optional status filter'),
        category: z.string().optional().describe('Optional category filter (case-insensitive)'),
      },
    },
    async (args) => {
      try {
        const events = await eventService.listEvents(auth.organizationId, {
          status: args.status as EventStatus | undefined,
          category: args.category,
        });
        return formatMcpSuccess(`Found ${events.length} event(s).`, { events });
      } catch (err) {
        console.error('[MCP get_events error]', err);
        return formatMcpError(err);
      }
    },
  );

  server.registerTool(
    'get_event_details',
    {
      title: 'Get Event Details',
      description:
        'Returns complete information about a specific event including schedule sessions and registration counts.',
      inputSchema: {
        event_id: z.string().min(1).describe('The unique EventFlow event ID'),
      },
    },
    async (args) => {
      try {
        const event = await eventService.getEventById(auth.organizationId, args.event_id);
        return formatMcpSuccess(`Retrieved details for "${event.title}".`, event);
      } catch (err) {
        console.error('[MCP get_event_details error]', err);
        return formatMcpError(err);
      }
    },
  );

  server.registerTool(
    'update_event',
    {
      title: 'Update Event',
      description:
        'Updates an existing event after validating ownership and input fields.',
      inputSchema: {
        event_id: z.string().min(1).describe('The unique EventFlow event ID'),
        title: z.string().min(3).max(160).optional(),
        description: z.string().min(10).max(5000).optional(),
        category: z.string().min(2).max(60).optional(),
        date: z.string().optional().describe('Event date in YYYY-MM-DD or ISO-8601 format'),
        start_time: z.string().regex(timeRegex).optional(),
        end_time: z.string().regex(timeRegex).optional(),
        venue: z.string().min(2).max(250).optional(),
        registration_deadline: z.string().optional(),
        capacity: z.number().int().min(1).max(100000).optional(),
        registration_fee: z.number().int().min(0).max(1000000).optional(),
        banner_url: z.string().url().nullable().optional(),
        status: z.enum(['DRAFT', 'PUBLISHED', 'CANCELLED']).optional(),
      },
    },
    async (args) => {
      try {
        const updated = await eventService.updateEvent(actor, args.event_id, {
          title: args.title,
          description: args.description,
          category: args.category,
          date: args.date,
          startTime: args.start_time,
          endTime: args.end_time,
          venue: args.venue,
          registrationDeadline: args.registration_deadline,
          capacity: args.capacity,
          registrationFeeInr: args.registration_fee,
          bannerUrl: args.banner_url,
          status: args.status as EventStatus | undefined,
        });
        return formatMcpSuccess(`Updated event "${updated.title}".`, updated);
      } catch (err) {
        console.error('[MCP update_event error]', err);
        return formatMcpError(err);
      }
    },
  );

  server.registerTool(
    'delete_event',
    {
      title: 'Delete Event',
      description:
        'Permanently deletes an event owned by the authenticated organizer. Requires confirm=true.',
      inputSchema: {
        event_id: z.string().min(1).describe('The unique EventFlow event ID'),
        confirm: z
          .boolean()
          .describe('Must be true to confirm permanent deletion of the event and its registrations'),
      },
    },
    async (args) => {
      try {
        if (!args.confirm) {
          return formatMcpError(
            new AppError(
              400,
              'CONFIRMATION_REQUIRED',
              'Set confirm=true to permanently delete this event.',
            ),
          );
        }
        const deleted = await eventService.deleteEvent(actor, args.event_id);
        return formatMcpSuccess(`Deleted event "${deleted.title}".`, deleted);
      } catch (err) {
        console.error('[MCP delete_event error]', err);
        return formatMcpError(err);
      }
    },
  );

  server.registerTool(
    'publish_event',
    {
      title: 'Publish Event',
      description:
        'Validates event details and publishes the event so its public registration page goes live.',
      inputSchema: {
        event_id: z.string().min(1).describe('The unique EventFlow event ID'),
      },
    },
    async (args) => {
      try {
        const published = await eventService.setEventStatus(
          actor,
          args.event_id,
          EventStatus.PUBLISHED,
        );
        return formatMcpSuccess(
          `Published "${published.title}". Public URL: ${published.publicUrl}`,
          published,
        );
      } catch (err) {
        console.error('[MCP publish_event error]', err);
        return formatMcpError(err);
      }
    },
  );
}
