# EventFlow Remote MCP Connection Guide (`MCP_SETUP.md`)

EventFlow exposes a production **Model Context Protocol (MCP)** server over **Streamable HTTP** (`POST /mcp`) built with the official `@modelcontextprotocol/sdk`.

Claude performs all natural-language understanding, parameter extraction, and planning using **your own Claude subscription**. EventFlow stores zero AI API keys and pays zero AI inference costs.

---

## 1. Generate a Scoped MCP Access Token

1. Log in to your EventFlow organizer dashboard (or register a new organization).
2. Navigate to **Settings** in the left sidebar.
3. Under **Claude Remote MCP Connection**, copy the **Remote Streamable HTTP MCP Endpoint**:
   - Local development: `http://localhost:4000/mcp`
   - Production deployment: `https://<your-render-backend>.onrender.com/mcp`
4. Enter a label (e.g., `Claude Desktop`) and click **Generate MCP Token**.
5. Copy the generated `ef_live_...` token immediately.

> **Security Note:** Tokens are stored as SHA-256 hashes in PostgreSQL and scoped strictly to your organization. You can revoke any token at any time from **Settings**.

---

## 2. Connect to Claude Desktop

Open your Claude Desktop configuration file:
- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

Add the `eventflow` server entry:

```json
{
  "mcpServers": {
    "eventflow": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://<your-render-backend>.onrender.com/mcp",
        "--header",
        "Authorization:Bearer <YOUR_EF_LIVE_TOKEN>"
      ]
    }
  }
}
```

Restart Claude Desktop completely. You will see **eventflow** with 9 active tools in Claude's MCP tool menu.

---

## 3. Connect to Claude.ai (Custom Connectors / Remote MCP)

1. Open **Claude.ai → Settings → Connectors** (or Integrations).
2. Click **Add custom connector**.
3. Enter:
   - **Name:** `EventFlow`
   - **Remote MCP Server URL:** Copy the **Claude.ai Custom Connector URL** shown in EventFlow **Settings** after generating your token:
     `https://<your-render-backend>.onrender.com/mcp?token=<YOUR_EF_LIVE_TOKEN>`
4. Save and enable the connector in a new Claude chat.

---

## 4. Connect via Claude Code CLI

```bash
claude mcp add --transport http eventflow https://<your-render-backend>.onrender.com/mcp \
  --header "Authorization: Bearer <YOUR_EF_LIVE_TOKEN>"
```

---

## 5. Available MCP Tools (9 Core Tools)

| Tool | Purpose | Key Inputs |
|---|---|---|
| `create_event` | Create a new event in PostgreSQL | `title`, `description`, `category`, `date`, `start_time`, `end_time`, `venue`, `registration_deadline`, `capacity`, `registration_fee` |
| `get_events` | List organizer's events | Optional `status`, `category` |
| `get_event_details` | Get full event record, schedule & registration stats | `event_id` |
| `update_event` | Update event title, capacity, pricing, dates, etc. | `event_id` + fields to update |
| `delete_event` | Permanently delete an event | `event_id`, `confirm: true` |
| `publish_event` | Validate & publish event + public registration URL | `event_id` |
| `create_event_session` | Add chronological agenda session | `event_id`, `session_title`, `description`, `start_time`, `end_time`, `speaker` |
| `get_event_registrations` | List participants and payment statuses | `event_id` |
| `get_event_analytics` | Capacity utilization, seats remaining & offline fee totals | `event_id` |

---

## 6. Recommended Acceptance Prompt for Evaluators

Paste this prompt into Claude after connecting:

> "Create a national-level hackathon called InnovateX 2027. The event will be conducted on March 15, 2027 from 09:00 to 21:00, with registration deadline March 10, 2027. Set the registration capacity to 200 participants, registration fee to 299 INR, and location to SRM University AP."

Then:
1. Open EventFlow **Dashboard → Events** and confirm **InnovateX 2027** appears.
2. Edit its title and capacity in the dashboard and save.
3. Refresh the browser page to confirm PostgreSQL persistence.
4. Ask Claude: *"Fetch the latest details for InnovateX 2027 from EventFlow."* and verify Claude reads the updated title and capacity.
