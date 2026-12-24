import { describe, expect, it, vi } from "vitest";

const calls: unknown[][] = [];

vi.mock("@supabase/supabase-js", () => {
  const query = {
    select: (...args: unknown[]) => (calls.push(["select", ...args]), query),
    eq: (...args: unknown[]) => (calls.push(["eq", ...args]), query),
    order: () => query,
    returns: async () => ({
      data: [{ id: "1", title: "A", description: "B", tags: null, image_url: "https://x.test/a.jpg", image_path: null, sort_order: null }],
      error: null,
    }),
  };
  return { createClient: () => ({ from: () => query }) };
});

import { getProjects } from "../src/lib/projects";

describe("getProjects", () => {
  it("asks for published projects only, so a draft never shows on the public site", async () => {
    const { projects } = await getProjects();
    expect(calls).toContainEqual(["eq", "is_published", true]);
    expect(projects[0]).toMatchObject({ title: "A", tags: [], sort_order: 0, show_on_home: false });
  });
});
