import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const auth = { user: null as { id: string } | null, isAdmin: false };

vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({
    auth: { getUser: async () => ({ data: { user: auth.user } }) },
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { is_admin: auth.isAdmin }, error: null }) }) }),
    }),
  }),
}));

import { proxy } from "../src/proxy";

const get = (path: string) => proxy(new NextRequest(`https://example.test${path}`));

describe("proxy", () => {
  beforeEach(() => {
    auth.user = null;
    auth.isAdmin = false;
  });

  it("sends a signed-out visitor from an admin page to the login page", async () => {
    const res = await get("/admin/projects");
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("https://example.test/login");
  });

  it("answers a signed-out API call with a JSON 401, not a redirect to a page", async () => {
    const res = await get("/api/admin/projects");
    expect(res.status).toBe(401);
    expect(res.headers.get("location")).toBeNull();
    expect((await res.json()).error).toMatch(/sign in again/i);
  });

  it("answers an API call from an account that is not an admin with a JSON 403", async () => {
    auth.user = { id: "u1" };
    const res = await get("/api/admin/projects");
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "This account is not an admin." });
  });

  it("lets an admin through", async () => {
    auth.user = { id: "u1" };
    auth.isAdmin = true;
    expect((await get("/api/admin/projects")).headers.get("x-middleware-next")).toBe("1");
  });
});
