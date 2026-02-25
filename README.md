# mcp-twilio

Send SMS messages, make phone calls, and look up phone numbers via Twilio.

## Tools

| Tool | Description |
|------|-------------|
| `send_sms` | Send an SMS message via Twilio. |
| `list_messages` | List recent SMS messages. |
| `make_call` | Initiate a phone call via Twilio. |
| `lookup_phone` | Look up information about a phone number. |
| `get_account` | Get Twilio account info and balance. |

## Configuration

| Variable | Required | Description |
|----------|----------|-------------|
| `TWILIO_ACCOUNT_SID` | Yes | Twilio Account SID |
| `TWILIO_AUTH_TOKEN` | Yes | Twilio Auth Token |
| `TWILIO_FROM_NUMBER` | Yes | Default sender phone number |

## Installation

```bash
git clone https://github.com/PetrefiedThunder/mcp-twilio.git
cd mcp-twilio
npm install
npm run build
```

## Usage with Claude Desktop

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "twilio": {
      "command": "node",
      "args": ["/path/to/mcp-twilio/dist/index.js"],
      "env": {
        "TWILIO_ACCOUNT_SID": "your-twilio-account-sid",
        "TWILIO_AUTH_TOKEN": "your-twilio-auth-token",
        "TWILIO_FROM_NUMBER": "your-twilio-from-number"
      }
    }
  }
}
```

## Usage with npx

```bash
npx mcp-twilio
```

## License

MIT
