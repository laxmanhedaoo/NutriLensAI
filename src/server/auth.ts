import "server-only";
import { DEMO_USER_ID } from "@/lib/ids";

/**
 * The signed-in user's id. Every data query is scoped by it (GuardRails: ownership on the backend).
 * MVP: there is no login yet, so this is always the seeded demo user. Real auth replaces only this function.
 */
export async function currentUserId(): Promise<string> {
  return DEMO_USER_ID;
}
