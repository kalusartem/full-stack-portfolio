import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { POST } from "../src/app/api/contact/route";

const post = (body: string, origin?: string) =>
  POST(
    new Request("https://example.test/api/contact", {
      method: "POST",
      headers: { host: "example.test", "Content-Type": "application/json", ...(origin && { origin }) },
      body,
    }),
  );

describe("POST /api/contact", () => {
  beforeEach(() => {
    vi.stubEnv("RESEND_API_KEY", "test");
    vi.stubEnv("CONTACT_TO_EMAIL", "owner@example.test");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "test");
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new Error("no request may leave these tests"))));
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("refuses another site's origin, and one that is not a URL", async () => {
    expect((await post("{}", "https://elsewhere.test")).status).toBe(403);
    expect((await post("{}", "null")).status).toBe(403);
  });

  it("answers 400 to a body that is not a JSON object", async () => {
    expect((await post("not json", "https://example.test")).status).toBe(400);
    expect((await post("null", "https://example.test")).status).toBe(400);
  });

  it("pretends success to a bot that fills in the hidden field, and sends nothing", async () => {
    const res = await post(JSON.stringify({ website: "x", name: "a", email: "a@b.co", message: "hi" }));
    expect(await res.json()).toEqual({ ok: true });
    expect(fetch).not.toHaveBeenCalled();
  });
});
