import { hashPassword } from "better-auth/crypto";
import { db } from "../src/lib/db";

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
if (!email || !password) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env");

// Written straight to the DB so it bypasses the campus-domain sign-up hook.
let adminUser = await db.user.findUnique({ where: { email } });
if (adminUser) {
  console.log(`admin exists: ${email}`);
} else {
  const id = crypto.randomUUID();
  adminUser = await db.user.create({
    data: {
      id,
      name: "Admin",
      email,
      emailVerified: true,
      role: "admin",
      studentId: "ADMIN",
      accounts: {
        create: {
          id: crypto.randomUUID(),
          accountId: id,
          providerId: "credential",
          password: await hashPassword(password),
        },
      },
    },
  });
  console.log(`admin created: ${email}`);
}

// Ensure sequences exist
await db.$executeRawUnsafe(`CREATE SEQUENCE IF NOT EXISTS found_report_seq START WITH 10;`);
await db.$executeRawUnsafe(`CREATE SEQUENCE IF NOT EXISTS lost_report_seq START WITH 10;`);

// Create a sample finder user
const finderEmail = "student@iut-dhaka.edu";
let finder = await db.user.findUnique({ where: { email: finderEmail } });
if (!finder) {
  const finderId = crypto.randomUUID();
  finder = await db.user.create({
    data: {
      id: finderId,
      name: "Tanzim Ahmed",
      email: finderEmail,
      emailVerified: true,
      role: "user",
      studentId: "210041234",
      accounts: {
        create: {
          id: crypto.randomUUID(),
          accountId: finderId,
          providerId: "credential",
          password: await hashPassword("password123"),
        },
      },
    },
  });
  console.log(`sample student created: ${finderEmail}`);
}

// Seed sample found reports for testing US-02
const samplePending1 = await db.foundReport.findUnique({ where: { reportId: "LF-2026-000001" } });
if (!samplePending1) {
  await db.foundReport.create({
    data: {
      reportId: "LF-2026-000001",
      name: "Black HP 65W Laptop Charger",
      category: "ELECTRONICS",
      description: "Original HP blue-pin laptop charger left on study table 4 near the window.",
      location: "Library 2nd Floor Study Room",
      foundAt: new Date(Date.now() - 3600000 * 4), // 4 hours ago
      status: "PENDING_HANDOVER",
      finderId: finder.id,
    },
  });
  console.log("seeded pending handover: LF-2026-000001");
}

const samplePending2 = await db.foundReport.findUnique({ where: { reportId: "LF-2026-000002" } });
if (!samplePending2) {
  await db.foundReport.create({
    data: {
      reportId: "LF-2026-000002",
      name: "Set of 3 Keys with Red IUT Lanyard",
      category: "KEYS",
      description: "Room key and two smaller padlock keys attached to an official IUT lanyard.",
      location: "Cafeteria Main Counter",
      foundAt: new Date(Date.now() - 3600000 * 2), // 2 hours ago
      status: "PENDING_HANDOVER",
      finderId: finder.id,
    },
  });
  console.log("seeded pending handover: LF-2026-000002");
}

const sampleInCustody = await db.foundReport.findUnique({ where: { reportId: "LF-2026-000003" } });
if (!sampleInCustody) {
  const created = await db.foundReport.create({
    data: {
      reportId: "LF-2026-000003",
      name: "Casio Scientific Calculator fx-991EX",
      category: "ELECTRONICS",
      description:
        "ClassWiz scientific calculator with a small astronaut sticker on the back cover.",
      location: "Academic Building 2, Room 304",
      foundAt: new Date(Date.now() - 86400000 * 1), // 1 day ago
      status: "IN_CUSTODY",
      finderId: finder.id,
      handedOverAt: new Date(Date.now() - 86400000 * 1 + 3600000),
      confirmedById: adminUser.id,
    },
  });
  await db.auditEvent.createMany({
    data: [
      {
        actorId: finder.id,
        action: "FOUND_REPORT_SUBMITTED",
        entityId: created.id,
        createdAt: new Date(Date.now() - 86400000 * 1),
      },
      {
        actorId: adminUser.id,
        action: "HANDOVER_CONFIRMED",
        entityId: created.id,
        createdAt: new Date(Date.now() - 86400000 * 1 + 3600000),
      },
    ],
  });
  console.log("seeded in-custody item: LF-2026-000003");
}

// Seed sample lost reports for testing US-22
const lostOpen = await db.lostReport.findUnique({ where: { reportId: "LR-2026-000001" } });
if (!lostOpen) {
  const created = await db.lostReport.create({
    data: {
      reportId: "LR-2026-000001",
      name: "Silver USB-C Hub (Anker 7-in-1)",
      category: "ELECTRONICS",
      description: "Compact space-gray Anker USB-C hub with HDMI and SD card slots.",
      location: "Academic Building 1, Lab 202",
      lostAt: new Date(Date.now() - 3600000 * 6),
      status: "OPEN",
      ownerId: finder.id,
    },
  });
  await db.auditEvent.create({
    data: {
      actorId: finder.id,
      action: "LOST_REPORT_SUBMITTED",
      entityId: created.id,
      createdAt: new Date(Date.now() - 3600000 * 6),
    },
  });
  console.log("seeded lost report (OPEN): LR-2026-000001");
}

const lostMatch = await db.lostReport.findUnique({ where: { reportId: "LR-2026-000002" } });
if (!lostMatch) {
  const created = await db.lostReport.create({
    data: {
      reportId: "LR-2026-000002",
      name: "Blue IUT Student ID Card",
      category: "CARDS_AND_IDS",
      description: "University student ID card inside a clear plastic sleeve.",
      location: "Central Mosque Walkway",
      lostAt: new Date(Date.now() - 86400000 * 2),
      status: "MATCH_FOUND",
      ownerId: finder.id,
    },
  });
  await db.auditEvent.createMany({
    data: [
      {
        actorId: finder.id,
        action: "LOST_REPORT_SUBMITTED",
        entityId: created.id,
        createdAt: new Date(Date.now() - 86400000 * 2),
      },
      {
        actorId: adminUser.id,
        action: "MATCH_FOUND",
        entityId: created.id,
        createdAt: new Date(Date.now() - 3600000 * 12),
      },
    ],
  });
  console.log("seeded lost report (MATCH_FOUND): LR-2026-000002");
}

const lostResolved = await db.lostReport.findUnique({ where: { reportId: "LR-2026-000003" } });
if (!lostResolved) {
  const created = await db.lostReport.create({
    data: {
      reportId: "LR-2026-000003",
      name: "Matte Black Insulated Water Bottle",
      category: "OTHER",
      description: "500ml stainless steel bottle with a small dent near the base.",
      location: "Auditorium Lobby",
      lostAt: new Date(Date.now() - 86400000 * 5),
      status: "RESOLVED",
      ownerId: finder.id,
    },
  });
  await db.auditEvent.createMany({
    data: [
      {
        actorId: finder.id,
        action: "LOST_REPORT_SUBMITTED",
        entityId: created.id,
        createdAt: new Date(Date.now() - 86400000 * 5),
      },
      {
        actorId: adminUser.id,
        action: "MATCH_FOUND",
        entityId: created.id,
        createdAt: new Date(Date.now() - 86400000 * 4),
      },
      {
        actorId: adminUser.id,
        action: "LOST_REPORT_RESOLVED",
        entityId: created.id,
        createdAt: new Date(Date.now() - 86400000 * 3),
      },
    ],
  });
  console.log("seeded lost report (RESOLVED): LR-2026-000003");
}
await db.$disconnect();
