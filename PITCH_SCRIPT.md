# EventFlow — 5-Minute Founder Pitch Script (`PITCH_SCRIPT.md`)

**Target Runtime:** 4 minutes 45 seconds (strictly under 5:00)

---

## 0:00 – 0:45 — Who You Are

"Hi, I'm **[Your Name]**, founder of **EventFlow** and a full-stack software engineer specializing in TypeScript, distributed backend systems, and developer tooling.

Before building EventFlow, I noticed a pattern across every college fest, hackathon, and community meetup I worked on: organizers spend hours juggling Google Forms, Excel sheets, WhatsApp groups, and Canva posters just to launch and manage a single event.

When I saw the challenge — *build a business that runs on Claude, with no AI inside it* — I realized event operations are the perfect fit for an AI-native execution layer powered by the Model Context Protocol."

---

## 0:45 – 1:15 — Your Best Work

"Previously, I built and shipped **[Insert Your Best Project / Achievement with real metrics — e.g., a campus platform or production backend that served X users / cut manual work by Y%]**.

That experience taught me two things: first, software wins when it eliminates repetitive operational glue; and second, unit economics matter from day one. Embedding LLM APIs directly into a low-ticket SaaS product destroys gross margins. EventFlow solves both."

---

## 1:15 – 2:15 — Why This Business Will Win

"Our target customers are **college clubs, hackathon organizers, startups, and community teams** across India.

Their problem isn't writing copy — they already use Claude for ideas and announcements. Their problem is **execution**: turning natural language into structured database records, live registration pages, chronological schedules, duplicate-safe attendee lists, and capacity analytics.

**Why can't they just use Claude alone?**
Because Claude chat has no persistent PostgreSQL database, no public registration URLs, no seat-limit enforcement, and no live organizer dashboard.

**EventFlow bridges that gap.** Customers bring their own Claude subscription. Claude does 100% of the thinking and reasoning; EventFlow executes over a remote **Model Context Protocol** server and persists every action in PostgreSQL — with **zero AI API keys and zero AI inference cost** on our balance sheet."

---

## 2:15 – 4:15 — Live Product Demonstration

*(Screen share: split or switching smoothly between Claude and the EventFlow Dashboard)*

1. **Connect Claude (0:15):**
   "Here in EventFlow **Settings**, I've generated a scoped MCP token and connected Claude to our live Streamable HTTP endpoint at `/mcp`."
2. **Natural-Language Creation (0:30):**
   "Now I tell Claude in plain English: *'Create a national-level hackathon called InnovateX 2027 on March 15, 2027, capacity 200, registration fee ₹299, at SRM University AP.'*
   Notice Claude parses the intent and invokes our `create_event` MCP tool — validating schemas with Zod and writing directly to PostgreSQL."
3. **Dashboard Sync & Editing (0:35):**
   "Switching to the EventFlow Dashboard: **InnovateX 2027** is already live under **Events** and logged in **Recent Activity** with a `Claude MCP` badge. Let's edit the title to *InnovateX National Hackathon 2027*, bump capacity to **250**, save, and hard-refresh the page — the changes persist in PostgreSQL."
4. **Publish, Register & Read Back via Claude (0:40):**
   "We can publish the event to open its live `/e/...` public registration page, submit a participant registration (automatically marked *Payment Pending* for the ₹299 offline fee), and finally ask Claude: *'Check the latest details and analytics for InnovateX.'* Claude invokes `get_event_details` and `get_event_analytics` and immediately sees our edited title, 250 capacity, and live attendee count."

---

## 4:15 – 5:00 — The Money

"Because EventFlow runs **zero AI inference**, our hosting costs are purely standard SaaS infrastructure: roughly **₹1,500–₹2,500/month** initially for managed PostgreSQL, backend hosting, and Vercel — under **₹10 per active customer per month** at scale.

Our pricing has three tiers:
- **Free (₹0/month):** Up to 10 events — our bottom-up campus acquisition wedge.
- **Pro (₹999/month):** Higher capacity, schedules, analytics, and multi-token MCP access (~95%+ gross margin).
- **Business (₹2,999/month):** Universities and corporate event teams.

To acquire our **first 100 customers**, we target Indian engineering college tech clubs and GDG/hackathon organizers directly — giving clubs the Free tier and converting high-volume fests to Pro.
- **Year 1:** 500 active organizations, ~150 paying Pro/Business customers (~₹1.8L MRR).
- **Year 3:** Regional event-ops standard for 5,000+ campuses, communities, and SMEs across India and APAC, expanding into ticketing payouts and sponsor workflows."
