import { z } from "zod";

export const CAMPUS_DOMAIN = "iut-dhaka.edu";

/** Exact-domain match: "x@iut-dhaka.edu.evil.com" and "iut-dhaka.edu@evil.com" fail. */
export function isCampusEmail(email: string) {
  const e = email.trim().toLowerCase();
  const at = e.lastIndexOf("@");
  return at > 0 && e.slice(at + 1) === CAMPUS_DOMAIN;
}

// TODO: confirm the real IUT student ID format and tighten this.
export const studentIdSchema = z
  .string()
  .trim()
  .regex(/^\d{6,12}$/, "Enter your student ID (digits only)");

const campusEmail = z
  .email("Enter a valid email")
  .refine(isCampusEmail, `Use your @${CAMPUS_DOMAIN} email`);

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your name").max(100),
    studentId: studentIdSchema,
    email: campusEmail,
    password: z.string().min(8, "At least 8 characters").max(128),
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .refine((data) => !data.confirmPassword || data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  // email, username (email without @domain) or student ID; resolved server-side in lib/auth.ts
  identifier: z.string().trim().min(1, "Enter your email, username or student ID"),
  password: z.string().min(1, "Enter your password"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const ITEM_CATEGORIES = [
  "ELECTRONICS",
  "CARDS_AND_IDS",
  "KEYS",
  "BOOKS_AND_STATIONERY",
  "BAGS_AND_WALLETS",
  "CLOTHING_AND_ACCESSORIES",
  "DOCUMENTS",
  "OTHER",
] as const;
export type ItemCategory = (typeof ITEM_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<ItemCategory, string> = {
  ELECTRONICS: "Electronics",
  CARDS_AND_IDS: "Cards & IDs",
  KEYS: "Keys",
  BOOKS_AND_STATIONERY: "Books & Stationery",
  BAGS_AND_WALLETS: "Bags & Wallets",
  CLOTHING_AND_ACCESSORIES: "Clothing & Accessories",
  DOCUMENTS: "Documents",
  OTHER: "Other",
};

export const confirmHandoverSchema = z.object({
  reportId: z.string().trim().min(1, "Report ID is required"),
});
export type ConfirmHandoverInput = z.infer<typeof confirmHandoverSchema>;

export const updateReportStatusSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("FOUND"),
    reportId: z.string().trim().min(1, "Report ID is required"),
    status: z.literal("IN_CUSTODY"),
  }),
  z.object({
    type: z.literal("LOST"),
    reportId: z.string().trim().min(1, "Report ID is required"),
    status: z.enum(["MATCH_FOUND", "RESOLVED"]),
  }),
]);
export type UpdateReportStatusInput = z.infer<typeof updateReportStatusSchema>;

/** Browser-submitted fields only. Finder, status and report ID are server-owned. */
export const foundReportSchema = z.object({
  name: z.string().trim().min(2, "Name the item").max(120),
  category: z.enum(ITEM_CATEGORIES, { error: "Choose a category" }),
  description: z.string().trim().min(10, "Describe the item in a sentence or two").max(1000),
  location: z.string().trim().min(2, "Say where you found it").max(200),
  latitude: z.number({ error: "Choose the location on the map" }).min(-90).max(90),
  longitude: z.number({ error: "Choose the location on the map" }).min(-180).max(180),
  foundAt: z.iso
    .datetime({ error: "Enter when you found it" })
    // 5 minutes of slack for device clocks that run ahead
    .refine((v) => Date.parse(v) <= Date.now() + 5 * 60_000, "The time cannot be in the future"),
  imageKey: z.string().max(200).optional(),
});
export type FoundReportInput = z.infer<typeof foundReportSchema>;
