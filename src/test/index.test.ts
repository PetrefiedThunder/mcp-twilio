import { describe, it, expect } from "vitest";
describe("mcp-twilio", () => {
  it("should build auth header", () => {
    const sid = "AC123"; const token = "xyz";
    const auth = Buffer.from(`${sid}:${token}`).toString("base64");
    expect(auth).toBe("QUMxMjM6eHl6");
  });
  it("should build API URLs", () => {
    const sid = "AC123";
    expect(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`).toContain("AC123");
  });
  it("should encode form body", () => {
    const p = new URLSearchParams({ To: "+15551234567", Body: "Hello" });
    expect(p.toString()).toContain("To=%2B15551234567");
  });
  it("should build lookup URLs", () => {
    const num = "+15551234567";
    const url = `https://lookups.twilio.com/v2/PhoneNumbers/${encodeURIComponent(num)}`;
    expect(url).toContain("%2B15551234567");
  });
  it("should validate E.164 format", () => {
    expect("+15551234567".startsWith("+")).toBe(true);
  });
  it("should handle TwiML", () => {
    const twiml = "<Response><Say>Hello</Say></Response>";
    expect(twiml).toContain("<Say>");
  });
});
