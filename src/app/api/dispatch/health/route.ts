import { NextResponse } from "next/server";
import { challengeCollections } from "@/lib/challengeDb";

const HEARTBEAT_TIMEOUT_MS = 15_000;

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { dispatchHeartbeats } = await challengeCollections();
    const heartbeat = await dispatchHeartbeats.findOne({ _id: "dispatch" });
    const lastSeen = heartbeat?.updatedAt ?? null;
    return NextResponse.json(
      {
        online: lastSeen !== null && Date.now() - lastSeen.getTime() <= HEARTBEAT_TIMEOUT_MS,
        last_seen_at: lastSeen?.toISOString() ?? null,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Dispatch worker health check failed:", error);
    return NextResponse.json(
      {
        error: {
          code: "DISPATCH_HEALTH_UNAVAILABLE",
          message: "Could not read the dispatch heartbeat. Check MONGODB_URI and MongoDB network access.",
        },
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
