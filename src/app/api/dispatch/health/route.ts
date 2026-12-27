import { NextResponse } from "next/server";
import { challengeCollections } from "@/lib/challengeDb";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { db } = await challengeCollections();
    await db.command({ ping: 1 });
    return NextResponse.json(
      {
        available: true,
        mode: "event-driven",
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Dispatch backend health check failed:", error);
    return NextResponse.json(
      {
        error: {
          code: "DISPATCH_BACKEND_UNAVAILABLE",
          message: "Could not reach MongoDB. Check MONGODB_URI and MongoDB network access.",
        },
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
