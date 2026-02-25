#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const RATE_LIMIT_MS = 200;
let lastRequestTime = 0;

function getAuth(): { sid: string; token: string } {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  if (!sid || !token) throw new Error("TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN required");
  return { sid, token };
}

async function twilioFetch(path: string, method = "GET", body?: URLSearchParams): Promise<any> {
  const now = Date.now();
  const elapsed = now - lastRequestTime;
  if (elapsed < RATE_LIMIT_MS) await new Promise((r) => setTimeout(r, RATE_LIMIT_MS - elapsed));
  lastRequestTime = Date.now();

  const { sid, token } = getAuth();
  const url = `https://api.twilio.com/2010-04-01/Accounts/${sid}${path}.json`;
  const headers: Record<string, string> = {
    Authorization: "Basic " + Buffer.from(`${sid}:${token}`).toString("base64"),
  };
  const opts: RequestInit = { method, headers };
  if (body) {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    opts.body = body.toString();
  }

  const res = await fetch(url, opts);
  if (!res.ok) {
    const err = await res.text().catch(() => "");
    throw new Error(`Twilio error: ${res.status} — ${err.slice(0, 500)}`);
  }
  return res.json();
}

const server = new McpServer({ name: "mcp-twilio", version: "1.0.0" });

server.tool(
  "send_sms",
  "Send an SMS message via Twilio.",
  {
    to: z.string().describe("Recipient phone number (E.164 format, e.g. '+15551234567')"),
    body: z.string().describe("Message body"),
    from: z.string().optional().describe("Sender phone number (defaults to TWILIO_FROM_NUMBER env)"),
  },
  async ({ to, body, from }) => {
    const fromNumber = from || process.env.TWILIO_FROM_NUMBER;
    if (!fromNumber) throw new Error("Provide 'from' or set TWILIO_FROM_NUMBER env");
    const params = new URLSearchParams({ To: to, From: fromNumber, Body: body });
    const data = await twilioFetch("/Messages", "POST", params);
    return { content: [{ type: "text" as const, text: JSON.stringify({
      sid: data.sid, status: data.status, to: data.to, from: data.from, dateSent: data.date_sent,
    }, null, 2) }] };
  }
);

server.tool(
  "list_messages",
  "List recent SMS messages.",
  {
    to: z.string().optional().describe("Filter by recipient"),
    from: z.string().optional().describe("Filter by sender"),
    limit: z.number().min(1).max(100).default(20),
  },
  async ({ to, from, limit }) => {
    const params = new URLSearchParams({ PageSize: String(limit) });
    if (to) params.set("To", to);
    if (from) params.set("From", from);
    const data = await twilioFetch(`/Messages?${params}`);
    const messages = data.messages?.map((m: any) => ({
      sid: m.sid, to: m.to, from: m.from, body: m.body,
      status: m.status, direction: m.direction, dateSent: m.date_sent,
    }));
    return { content: [{ type: "text" as const, text: JSON.stringify(messages, null, 2) }] };
  }
);

server.tool(
  "make_call",
  "Initiate a phone call via Twilio.",
  {
    to: z.string().describe("Recipient phone number (E.164)"),
    from: z.string().optional().describe("Caller ID (defaults to TWILIO_FROM_NUMBER)"),
    twiml: z.string().optional().describe("TwiML instructions (e.g. '<Response><Say>Hello!</Say></Response>')"),
    url: z.string().optional().describe("URL returning TwiML (alternative to inline twiml)"),
  },
  async ({ to, from, twiml, url }) => {
    const fromNumber = from || process.env.TWILIO_FROM_NUMBER;
    if (!fromNumber) throw new Error("Provide 'from' or set TWILIO_FROM_NUMBER");
    if (!twiml && !url) throw new Error("Provide either 'twiml' or 'url'");
    const params = new URLSearchParams({ To: to, From: fromNumber });
    if (twiml) params.set("Twiml", twiml);
    if (url) params.set("Url", url);
    const data = await twilioFetch("/Calls", "POST", params);
    return { content: [{ type: "text" as const, text: JSON.stringify({
      sid: data.sid, status: data.status, to: data.to, from: data.from,
    }, null, 2) }] };
  }
);

server.tool(
  "lookup_phone",
  "Look up information about a phone number.",
  {
    phoneNumber: z.string().describe("Phone number (E.164)"),
  },
  async ({ phoneNumber }) => {
    const { sid, token } = getAuth();
    const url = `https://lookups.twilio.com/v2/PhoneNumbers/${encodeURIComponent(phoneNumber)}?Fields=line_type_intelligence`;
    const res = await fetch(url, {
      headers: { Authorization: "Basic " + Buffer.from(`${sid}:${token}`).toString("base64") },
    });
    if (!res.ok) throw new Error(`Lookup error: ${res.status}`);
    const data = await res.json();
    return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "get_account",
  "Get Twilio account info and balance.",
  {},
  async () => {
    const data = await twilioFetch("");
    return { content: [{ type: "text" as const, text: JSON.stringify({
      friendlyName: data.friendly_name, status: data.status, type: data.type,
      balance: data.balance, currency: data.currency,
    }, null, 2) }] };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => { console.error("Fatal:", err); process.exit(1); });
