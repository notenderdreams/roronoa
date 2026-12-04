import { beforeAll, beforeEach, describe, expect, test } from "bun:test";
import type { NextRequest } from "next/server";
import { createFoundReport } from "@/actions/found";
import { confirmHandover } from "@/actions/handover";
import { POST } from "@/app/api/uploads/found-image/route";
import { db } from "@/lib/db";
import { getFoundInventory, getPendingHandovers } from "@/queries/handover";
import { getMyReports } from "@/queries/reports";
import { actAs, createUser, IMAGES, resetDb, uploadRequest, validReport } from "./helpers";

type User = Awaited<ReturnType<typeof createUser>>;
let finder: User;
let other: User;
let admin: User;

beforeAll(async () => {
  await resetDb();
  finder = await createUser();
  other = await createUser();
  admin = await createUser("admin");
});

beforeEach(async () => {
  await db.auditEvent.deleteMany();
  await db.foundReport.deleteMany();
  actAs(finder);
});

const upload = async (bytes?: number[] | Uint8Array, type?: string) => {
  const res = await POST(uploadRequest(bytes, type) as NextRequest);
  return { status: res.status, body: (await res.json()) as { imageKey?: string; error?: string } };
};

async function submit(patch: object = {}) {
  const result = await createFoundReport({ ...validReport(), ...patch });
  if ("error" in result) throw new Error(result.error);
  return result.reportId;
}

describe("photo upload", () => {
  test("needs a session", async () => {
    actAs();
    expect((await upload(IMAGES.png)).status).toBe(401);
  });

  test.each(Object.entries(IMAGES))("stores a %s under the caller's prefix", async (ext, bytes) => {
    const { status, body } = await upload(bytes);
    expect(status).toBe(200);
    expect(body.imageKey).toStartWith(`found/${finder.id}/`);
    expect(body.imageKey).toEndWith(`.${ext}`);
  });

  test("judges the type by content, not by what the browser claims", async () => {
    expect((await upload([...Buffer.from("<script>")], "image/png")).status).toBe(415);
  });

  test("rejects a missing or empty file", async () => {
    expect((await upload()).status).toBe(400);
    expect((await upload([])).status).toBe(400);
  });

  test("rejects files over 4 MB", async () => {
    const big = new Uint8Array(4 * 1024 * 1024 + 1);
    big.set(IMAGES.png);
    expect((await upload(big)).status).toBe(413);
  });
});

describe("createFoundReport", () => {
  test("redirects to login without a session and writes nothing", async () => {
    actAs();
    await expect(createFoundReport(validReport())).rejects.toThrow("NEXT_REDIRECT");
    expect(await db.foundReport.count()).toBe(0);
  });

  test("saves the report as pending, owned by the caller, with an audit event", async () => {
    const reportId = await submit({ finderId: other.id, status: "IN_CUSTODY" });
    expect(reportId).toMatch(/^LF-\d{4}-\d{6}$/);

    const report = await db.foundReport.findUniqueOrThrow({ where: { reportId } });
    expect(report).toMatchObject({
      finderId: finder.id,
      status: "PENDING_HANDOVER",
      latitude: 23.9487,
      longitude: 90.3795,
      imageKey: null,
    });
    expect(await db.auditEvent.findMany()).toMatchObject([
      { actorId: finder.id, entityId: report.id, action: "FOUND_REPORT_SUBMITTED" },
    ]);
  });

  test("gives concurrent reports distinct IDs", async () => {
    const ids = await Promise.all(Array.from({ length: 5 }, () => submit()));
    expect(new Set(ids).size).toBe(5);
  });

  test("returns a message for invalid input and writes nothing", async () => {
    const result = await createFoundReport({ ...validReport(), name: "" });
    expect(result).toEqual({ error: "Name the item" });
    expect(await db.foundReport.count()).toBe(0);
  });

  test("attaches the caller's uploaded photo", async () => {
    const { imageKey } = (await upload(IMAGES.jpg)).body;
    const reportId = await submit({ imageKey });
    const report = await db.foundReport.findUniqueOrThrow({ where: { reportId } });
    expect(report.imageKey).toBe(imageKey!);
  });

  test("refuses another user's photo", async () => {
    actAs(other);
    const { imageKey } = (await upload(IMAGES.jpg)).body;
    actAs(finder);
    expect(await createFoundReport({ ...validReport(), imageKey })).toHaveProperty("error");
    expect(await db.foundReport.count()).toBe(0);
  });

  test("refuses a photo that was never uploaded", async () => {
    const imageKey = `found/${finder.id}/missing.jpg`;
    expect(await createFoundReport({ ...validReport(), imageKey })).toHaveProperty("error");
    expect(await db.foundReport.count()).toBe(0);
  });
});

describe("from submission to custody", () => {
  test("finder submits, admin confirms, both see the new status", async () => {
    const { imageKey } = (await upload(IMAGES.png)).body;
    const reportId = await submit({ imageKey });

    expect((await getMyReports()).reports).toMatchObject([
      { reportId, status: "PENDING_HANDOVER" },
    ]);

    actAs(admin);
    const [pending] = await getPendingHandovers();
    expect(pending.reportId).toBe(reportId);
    expect((await fetch(pending.imageUrl!)).status).toBe(200);
    expect(await getFoundInventory()).toEqual([]);

    await confirmHandover({ reportId });
    expect(await getPendingHandovers()).toEqual([]);
    expect(await getFoundInventory()).toMatchObject([{ reportId, status: "IN_CUSTODY" }]);

    actAs(finder);
    expect((await getMyReports()).reports).toMatchObject([{ reportId, status: "IN_CUSTODY" }]);
  });

  test("a finder cannot confirm their own handover", async () => {
    const reportId = await submit();
    await expect(confirmHandover({ reportId })).rejects.toThrow("NEXT_REDIRECT");
    const report = await db.foundReport.findUniqueOrThrow({ where: { reportId } });
    expect(report.status).toBe("PENDING_HANDOVER");
  });

  test("other users do not see the report", async () => {
    await submit();
    actAs(other);
    expect((await getMyReports()).reports).toEqual([]);
  });
});
