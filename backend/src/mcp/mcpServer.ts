import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { AuthContext } from '../middleware/auth.middleware.js';
import { registerEventTools } from './tools/event.tools.js';
import { registerSessionTools } from './tools/session.tools.js';
import { registerRegistrationAndAnalyticsTools } from './tools/registration.tools.js';

export function createEventFlowMcpServer(auth: AuthContext): McpServer {
  const server = new McpServer(
    {
      name: 'eventflow-mcp',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
      },
    },
  );

  registerEventTools(server, auth);
  registerSessionTools(server, auth);
  registerRegistrationAndAnalyticsTools(server, auth);

  return server;
}
