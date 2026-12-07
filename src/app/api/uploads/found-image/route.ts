import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/guards";
import { saveImage } from "@/lib/storage";

// Vercel rejects request bodies over 4.5 MB.
const MAX_IMAGE_SIZE = 4 * 1024 * 1024;

/** Type from the file's first bytes: the browser-declared type can be anything. */
function sniffImage(b: Uint8Array) {
  const ascii = (from: number, to: number) => String.fromCharCode(...b.subarray(from, to));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { type: "image/jpeg", ext: "jpg" };
  if (b[0] === 0x89 && ascii(1, 4) === "PNG") return { type: "image/png", ext: "png" };
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { type: "image/webp", ext: "webp" };
  return null;
}

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return fail("Log in to upload", 401);

  const file = (await request.formData().catch(() => null))?.get("image");
  if (!(file instanceof File) || file.size === 0) return fail("Choose an image", 400);
  if (file.size > MAX_IMAGE_SIZE) return fail("Image must be 4 MB or smaller", 413);

  const body = new Uint8Array(await file.arrayBuffer());
  const image = sniffImage(body);
  if (!image) return fail("Only JPEG, PNG and WebP images are supported", 415);

  const imageKey = `found/${session.user.id}/${crypto.randomUUID()}.${image.ext}`;
  try {
    await saveImage(imageKey, body, image.type);
  } catch (error) {
    console.error("Found image upload failed", error);
    return fail("Image storage is unavailable", 503);
  }
  return NextResponse.json({ imageKey });
}
