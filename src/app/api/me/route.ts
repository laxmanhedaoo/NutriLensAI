import { UserUpdateSchema } from "@/domain/schemas";
import { currentUserId } from "@/server/auth";
import { handle, parse, readJson } from "@/server/http";
import { getUser, updateUser } from "@/server/repositories/users";

export const dynamic = "force-dynamic";

/** GET /api/me — the signed-in user's profile. */
export const GET = handle(async () => getUser(await currentUserId()));

/** PATCH /api/me — update optional personal preferences. */
export const PATCH = handle(async (req: Request) =>
  updateUser(await currentUserId(), parse(UserUpdateSchema.strict(), await readJson(req))),
);
