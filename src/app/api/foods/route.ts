import { handle } from "@/server/http";
import { listFoods } from "@/server/repositories/foods";

export const dynamic = "force-dynamic";

/** GET /api/foods — the trusted food reference with portions. */
export const GET = handle(async () => listFoods());
