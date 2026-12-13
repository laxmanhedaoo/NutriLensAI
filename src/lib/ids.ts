import { createHash } from "node:crypto";

/** Fixed namespace for NutriLens name-based ids. Never change it: seeded ids depend on it. */
const NAMESPACE = "6f1c2b9e-4d0a-5b7e-9c3f-1a2b3c4d5e6f";

/** RFC 4122 UUID v5 — the same name always gives the same id (used for seeded foods, portions, demo user). */
export function uuidV5(name: string, namespace = NAMESPACE): string {
  const ns = Buffer.from(namespace.replace(/-/g, ""), "hex");
  const hash = createHash("sha1").update(ns).update(name).digest();
  hash[6] = (hash[6] & 0x0f) | 0x50;
  hash[8] = (hash[8] & 0x3f) | 0x80;
  const h = hash.subarray(0, 16).toString("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export const foodIdFromSlug = (slug: string) => uuidV5(`food:${slug}`);
export const portionIdFromSlug = (slug: string) => uuidV5(`portion:${slug}`);
export const DEMO_USER_ID = uuidV5("user:demo");
