// app/api/automations/primary/route.ts
//
// Returns the current user's first enabled automation ID.
// Exists so the dashboard doesn't need to query Firestore directly from the
// client (which would require opening up security rules on `automations`,
// a collection that holds spreadsheetId / sheet config we'd rather not
// expose broadly). Uses the admin SDK, same auth pattern as /api/pipeline/sync.

import { NextRequest, NextResponse } from "next/server";
import "../../../lib/firebaseAdmin"; // side-effect import: ensures the admin app is initialized
import { getAuth } from "firebase-admin/auth";
import { db } from "../../../lib/firebaseAdmin";

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Missing auth token" }, { status: 401 });
    }

    const idToken = authHeader.split("Bearer ")[1];
    const decoded = await getAuth().verifyIdToken(idToken);
    const uid = decoded.uid;

    const snap = await db
      .collection("automations")
      .where("uid", "==", uid)
      .where("enabled", "==", true)
      .limit(1)
      .get();

    if (snap.empty) {
      return NextResponse.json({ automationId: null }, { status: 200 });
    }

    return NextResponse.json({ automationId: snap.docs[0].id }, { status: 200 });
  } catch (err: any) {
    console.error("Fetch primary automation error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to fetch automation" },
      { status: 500 }
    );
  }
}