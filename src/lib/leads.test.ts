import { describe, expect, it } from "vitest";
import { leadSchema } from "./leads";

describe("leadSchema", () => {
  const base = { name: "Sam Rivera", message: "Need a car for a week in March" };
  it("accepts an email or a phone", () => {
    expect(leadSchema.safeParse({ ...base, email: "sam@test.dev" }).success).toBe(true);
    expect(leadSchema.safeParse({ ...base, phone: "720 555 1234" }).success).toBe(true);
  });
  it("needs some way to reply", () => {
    const r = leadSchema.safeParse(base);
    expect(r.success).toBe(false);
  });
  it("rejects a bad email", () => {
    expect(leadSchema.safeParse({ ...base, email: "nope" }).success).toBe(false);
  });
});
