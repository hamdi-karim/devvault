import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { getItemDetail } from "@/lib/db/items";

function errorResponse(error: string, status: number) {
  return NextResponse.json({ success: false, data: null, error }, { status });
}

// Full item detail for the item drawer, scoped to the signed-in user.
export async function GET(_request: Request, ctx: RouteContext<"/api/items/[id]">) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return errorResponse("Unauthorized", 401);

  const { id } = await ctx.params;
  try {
    const item = await getItemDetail(userId, id);
    // Another user's item gets the same 404 as a missing one, so ids aren't revealed.
    if (!item) return errorResponse("Item not found", 404);
    return NextResponse.json({ success: true, data: item, error: null });
  } catch (error) {
    console.error("Loading item failed", error);
    return errorResponse("Something went wrong. Please try again.", 500);
  }
}
