import { NextRequest, NextResponse } from "next/server";
import "../../../lib/firebaseAdmin";
import { db } from "../../../lib/firebaseAdmin";
import { getAuth } from "firebase-admin/auth";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const uidFromQuery = searchParams.get("uid");

    const authHeader = req.headers.get("authorization");
    let verifiedUid = uidFromQuery;

    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.split("Bearer ")[1];
      if (token) {
        try {
          const decodedToken = await getAuth().verifyIdToken(token);
          verifiedUid = decodedToken.uid;
        } catch {
          // Token decoding failed, fall back to query param
        }
      }
    }

    if (!verifiedUid) {
      return NextResponse.json({ error: "Missing user ID parameter" }, { status: 400 });
    }

    // 1. Fetch user root document
    const userDocRef = db.collection("users").doc(verifiedUid);
    const userSnap = await userDocRef.get();

    if (!userSnap.exists) {
      return NextResponse.json({ error: "User document not found" }, { status: 404 });
    }

    const userData = userSnap.data() || {};

    // 2. Fetch stats data
    // Case A: Stats are stored directly inside the user document
    let statsData = userData.stats || userData;

    // Case B: Stats are in a subcollection document (e.g., users/{uid}/stats/summary or users/{uid}/stats/stats)
    if (!statsData.emailsProcessed && statsData.emailsProcessed !== 0) {
      const statsSubcollDoc = await userDocRef.collection("stats").doc("summary").get();
      if (statsSubcollDoc.exists) {
        statsData = statsSubcollDoc.data() || {};
      } else {
        // Try checking a doc named 'stats' inside stats subcollection
        const altStatsSubcollDoc = await userDocRef.collection("stats").doc("stats").get();
        if (altStatsSubcollDoc.exists) {
          statsData = altStatsSubcollDoc.data() || {};
        }
      }
    }

    // Case C: Stats live in a root-level "stats" collection under doc(uid)
    if (!statsData.emailsProcessed && statsData.emailsProcessed !== 0) {
      const rootStatsDoc = await db.collection("stats").doc(verifiedUid).get();
      if (rootStatsDoc.exists) {
        statsData = rootStatsDoc.data() || {};
      }
    }

    // 3. Map Firebase field names to the metrics expected by StatsPanel
    const metrics = {
      receivedCount: Number(statsData.emailsProcessed ?? userData.metrics?.receivedCount ?? 0),
      pushedCount: Number(statsData.rowsWritten ?? userData.metrics?.pushedCount ?? 0),
      pendingReviewCount: Number(statsData.reviewCount ?? userData.metrics?.pendingReviewCount ?? 0),
    };

    return NextResponse.json(
      {
        displayName: userData.displayName || userData.name || "",
        email: userData.email || "",
        username: userData.username || "",
        emailConnected: Boolean(userData.emailConnected && userData.gmail_refresh_token),
        sheetsConnected: Boolean(userData.sheetsConnected && userData.sheets_refresh_token),
        connectedEmailProvider: userData.connectedEmailProvider || (userData.emailConnected ? "gmail" : null),
        connectedSheetsProvider: userData.connectedSheetsProvider || (userData.sheetsConnected ? "google-sheets" : null),
        metrics,
      },
      { status: 200 }
    );
  } catch (err: any) {
    console.error("Profile API Error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to fetch user profile" },
      { status: 500 }
    );
  }
}