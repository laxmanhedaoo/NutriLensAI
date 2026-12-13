import "server-only";
import { db } from "@/lib/db";
import { UserSchema } from "@/domain/schemas";
import type { User, UserUpdate } from "@/domain/types";
import { notFound } from "@/server/http";

type UserRow = NonNullable<Awaited<ReturnType<ReturnType<typeof db>["user"]["findUnique"]>>>;

const toUser = (u: UserRow): User =>
  UserSchema.parse({
    ...u,
    height_cm: u.height_cm === null ? null : Number(u.height_cm),
    weight_kg: u.weight_kg === null ? null : Number(u.weight_kg),
    created_at: u.created_at.toISOString(),
  });

export async function getUser(userId: string): Promise<User> {
  const row = await db().user.findUnique({ where: { id: userId } });
  if (!row) throw notFound("Your profile");
  return toUser(row);
}

export async function updateUser(userId: string, patch: UserUpdate): Promise<User> {
  await getUser(userId);
  return toUser(await db().user.update({ where: { id: userId }, data: patch }));
}
