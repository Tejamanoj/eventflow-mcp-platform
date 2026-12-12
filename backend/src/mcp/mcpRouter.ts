import { Router } from 'express';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { requireMcpAuth } from '../middleware/mcpAuth.middleware.js';
import { createEventFlowMcpServer } from './mcpServer.js';

export const mcpRouter = Router();

mcpRouter.use(requireMcpAuth);

mcpRouter.post('/', async (req, res) => {
  const server = createEventFlowMcpServer(req.authContext!);
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
  });

  res.on('close', () => {
    void transport.close();
    void server.close();
  });

  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (err) {
    console.error('[MCP POST /mcp error]', err);
    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: '2.0',
        error: {
          code: -32603,
          message: 'Internal MCP server error',
        },
        id: null,
      });
    }
  }
});

mcpRouter.get('/', (_req, res) => {
  res.status(405).json({
    jsonrpc: '2.0',
    error: {
      code: -32000,
      message: 'Method not allowed. Use POST /mcp for Streamable HTTP MCP requests.',
    },
    id: null,
  });
});

mcpRouter.delete('/', (_req, res) => {
  res.status(200).json({ ok: true });
});
