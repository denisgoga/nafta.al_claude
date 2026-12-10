import { revalidateTag } from "next/cache";
import { PRICES_TAG } from "@/lib/data/snapshot";

/** Called by scripts after they change data, e.g. a new cap. */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ ok: false }, { status: 401 });
  }
  revalidateTag(PRICES_TAG, { expire: 0 });
  return Response.json({ ok: true });
}
