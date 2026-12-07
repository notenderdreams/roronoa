import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { request } from "./setup";

export async function resetDb() {
  await db.$executeRawUnsafe(
    `TRUNCATE "user", "session", "account", "verification", "found_report", "lost_report", "audit_event" CASCADE`,
  );
}

let count = 0;

/** Signs up through Better Auth and returns the user plus the headers of their session. */
export async function createUser(role: "user" | "admin" = "user") {
  count += 1;
  const { headers, response } = await auth.api.signUpEmail({
    body: {
      name: `Tester ${count}`,
      email: `tester${count}@iut-dhaka.edu`,
      password: "testpass123",
      studentId: `2300410${String(count).padStart(2, "0")}`,
    },
    returnHeaders: true,
  });
  if (role === "admin") await db.user.update({ where: { id: response.user.id }, data: { role } });
  const cookie = headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ");
  return { id: response.user.id, headers: new Headers({ cookie }) };
}

export function actAs(user?: { headers: Headers }) {
  request.headers = user?.headers ?? new Headers();
}

export const validReport = () => ({
  name: "Casio calculator",
  category: "ELECTRONICS" as const,
  description: "Black scientific calculator with a sticker.",
  location: "Library, second floor",
  latitude: 23.9487,
  longitude: 90.3795,
  foundAt: new Date(Date.now() - 60_000).toISOString(),
});

export const IMAGES = {
  jpg: [0xff, 0xd8, 0xff, 0xe0, 0, 0],
  png: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  webp: [...Buffer.from("RIFF0000WEBPVP8 ")],
};

export function uploadRequest(bytes?: number[] | Uint8Array, type = "image/png") {
  const body = new FormData();
  if (bytes) body.set("image", new File([new Uint8Array(bytes)], "photo", { type }));
  return new Request("http://localhost:3000/api/uploads/found-image", { method: "POST", body });
}
