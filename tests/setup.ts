/**
 * Integration test environment: real Postgres and S3 from docker-compose (`bun run db:up`),
 * in a separate database and bucket. Only the Next.js request context is faked.
 */
import { CreateBucketCommand, S3Client } from "@aws-sdk/client-s3";
import { mock } from "bun:test";

const DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? "postgresql://roronoa:roronoa@localhost:5433/roronoa_test";
// The tests wipe every table, so refuse anything that is not clearly a test database.
if (!new URL(DATABASE_URL).pathname.endsWith("_test"))
  throw new Error("TEST_DATABASE_URL must name a database ending in _test");

// Assigned, not defaulted: Bun has already loaded the developer's .env by now.
Object.assign(process.env, {
  DATABASE_URL,
  BETTER_AUTH_SECRET: "test-secret-test-secret-test-secret",
  BETTER_AUTH_URL: "http://localhost:3000",
  SKIP_EMAIL_VERIFICATION: "true",
  BREVO_API_KEY: "",
  S3_ENDPOINT: "http://localhost:9000",
  S3_REGION: "us-east-1",
  S3_BUCKET: "roronoa-test",
  S3_ACCESS_KEY: "minio",
  S3_SECRET_KEY: "minio12345",
  S3_FORCE_PATH_STYLE: "true",
});

const migrate = Bun.spawnSync(["bun", "--bun", "prisma", "migrate", "deploy"], {
  env: process.env,
});
if (migrate.exitCode !== 0)
  throw new Error(`Test migration failed (is \`bun run db:up\` running?)\n${migrate.stderr}`);

const s3 = new S3Client({
  endpoint: process.env.S3_ENDPOINT,
  region: process.env.S3_REGION,
  forcePathStyle: true,
  credentials: { accessKeyId: "minio", secretAccessKey: "minio12345" },
});
// `docker compose up --wait` does not wait for S3 to accept requests, so retry for a while.
for (let attempt = 1; ; attempt++) {
  try {
    await s3.send(new CreateBucketCommand({ Bucket: process.env.S3_BUCKET }));
    break;
  } catch (e) {
    const { name } = e as Error;
    if (["BucketAlreadyOwnedByYou", "BucketAlreadyExists"].includes(name)) break;
    if (attempt === 30) throw e;
    await Bun.sleep(1000);
  }
}

/** The "browser" making the current request. */
export const request = { headers: new Headers() };

mock.module("next/headers", () => ({
  headers: async () => request.headers,
  cookies: async () => ({ get: () => undefined, set: () => {} }),
}));
mock.module("next/cache", () => ({ revalidatePath: () => {} }));
