# mcp-twilio

MCP server for [Twilio](https://twilio.com) — send SMS, make calls, phone lookup. Requires Twilio account.

## Tools

| Tool | Description |
|------|-------------|
| `send_sms` | Send SMS messages |
| `list_messages` | List recent messages with filters |
| `make_call` | Initiate phone calls with TwiML |
| `lookup_phone` | Look up phone number info (carrier, type) |
| `get_account` | Get account info and balance |

## Setup

```
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_FROM_NUMBER=+15551234567  # optional default sender
```

## Install

```bash
npm install && npm run build
```

## License

MIT
