// app/api/pipeline/sync/route.ts
//
// Deliberately thin. All logic lives in services/pipeline.ts.

import { NextRequest, NextResponse } from "next/server";
import "../../../lib/firebaseAdmin"; // side-effect import: ensures the admin app is initialized
import { getAuth } from "firebase-admin/auth";
import { syncPipeline } from "../../../services/pipeline";

export async function POST(req: NextRequest) {
  try {
    // 1. Auth: expects `Authorization: Bearer <Firebase ID token>` from the client.
    // ASSUMPTION: your authStore currently keeps the Firebase user client-side
    // only. You'll need to attach the ID token to this request from the
    // dashboard's Sync button (see note below).
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Missing auth token" }, { status: 401 });
    }

    const idToken = authHeader.split("Bearer ")[1];
    const decoded = await getAuth().verifyIdToken(idToken);
    const uid = decoded.uid;

    // 2. Body: which automation to run.
    const { automationId } = await req.json();
    if (!automationId) {
      return NextResponse.json(
        { error: "automationId is required" },
        { status: 400 }
      );
    }

    // 3. Run it.
    const result = await syncPipeline(uid, automationId);

    return NextResponse.json(result, { status: 200 });
  } catch (err: any) {
    console.error("Pipeline sync error:", err);
    return NextResponse.json(
      { error: err.message || "Sync failed" },
      { status: 500 }
    );
  }
}