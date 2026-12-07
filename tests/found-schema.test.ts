import { describe, expect, test } from "bun:test";
import { foundReportSchema } from "@/lib/schemas";
import { validReport } from "./helpers";

const firstError = (patch: object) =>
  foundReportSchema.safeParse({ ...validReport(), ...patch }).error?.issues[0].message;

describe("foundReportSchema", () => {
  test("accepts a complete report", () => {
    expect(foundReportSchema.safeParse(validReport()).success).toBe(true);
  });

  test.each([
    [{ name: " " }, "Name the item"],
    [{ category: "SPACESHIP" }, "Choose a category"],
    [{ description: "short" }, "Describe the item in a sentence or two"],
    [{ location: "" }, "Say where you found it"],
    [{ latitude: undefined }, "Choose the location on the map"],
    [{ longitude: undefined }, "Choose the location on the map"],
    [{ foundAt: "yesterday" }, "Enter when you found it"],
    [{ foundAt: "2999-01-01T00:00:00.000Z" }, "The time cannot be in the future"],
  ])("rejects %o", (patch, message) => {
    expect(firstError(patch)).toBe(message);
  });

  test.each([{ latitude: 91 }, { latitude: -91 }, { longitude: 181 }, { longitude: -181 }])(
    "rejects coordinates out of range %o",
    (patch) => {
      expect(foundReportSchema.safeParse({ ...validReport(), ...patch }).success).toBe(false);
    },
  );

  test("drops fields the server owns", () => {
    const parsed = foundReportSchema.parse({
      ...validReport(),
      status: "IN_CUSTODY",
      finderId: "someone",
      reportId: "LF-0000-000000",
    });
    expect(parsed).not.toHaveProperty("status");
    expect(parsed).not.toHaveProperty("finderId");
    expect(parsed).not.toHaveProperty("reportId");
  });
});
