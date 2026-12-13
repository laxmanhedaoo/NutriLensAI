import "server-only";
import { NextResponse } from "next/server";
import type { z } from "zod";

/** An error whose message is safe to show the user. Anything else becomes a generic 500. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export const notFound = (what = "This item") => new HttpError(404, `${what} no longer exists.`);
export const badRequest = () => new HttpError(400, "Some details look wrong. Please check and try again.");

export function parse<T>(schema: z.ZodType<T>, value: unknown): T {
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw badRequest();
  return parsed.data;
}

export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw badRequest();
  }
}

/**
 * Wraps a route handler: maps HttpError to its status and message, and hides every other failure
 * behind a friendly 500 (GuardRails: no stack traces or internal errors to the client).
 */
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<unknown>) {
  return async (...args: A): Promise<Response> => {
    try {
      const body = await fn(...args);
      return body === undefined ? new Response(null, { status: 204 }) : NextResponse.json(body);
    } catch (e) {
      if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status });
      console.error("[api] unexpected error", e);
      return NextResponse.json({ error: "Something went wrong on our side. Please try again." }, { status: 500 });
    }
  };
}
