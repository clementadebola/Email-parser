// app/api/sheets/create/route.ts

import { NextRequest, NextResponse } from "next/server";
import "../../../lib/firebaseAdmin"; // ensures admin app is initialized
import { getAuth } from "firebase-admin/auth";
import { db } from "../../../lib/firebaseAdmin";
import { createSpreadsheet } from "../../../lib/sheets";

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Missing auth token" }, { status: 401 });
    }

    const idToken = authHeader.split("Bearer ")[1];
    const decoded = await getAuth().verifyIdToken(idToken);
    const uid = decoded.uid;

    const body = await req.json().catch(() => ({}));
    const { title } = body;

    if (!title?.trim()) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const userRef = db.collection("users").doc(uid);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const user = userSnap.data()!;
    if (!user.sheetsConnected || !user.sheets_refresh_token) {
      return NextResponse.json(
        { error: "Google Sheets is not connected for this account. Please connect Google Sheets in settings." },
        { status: 400 }
      );
    }

    try {
      const { spreadsheetId, worksheet, url } = await createSpreadsheet(
        user.sheets_refresh_token,
        title
      );

      return NextResponse.json({ spreadsheetId, worksheet, url }, { status: 200 });
    } catch (sheetErr: any) {
      // Catch Google API token failures specifically
      if (
        sheetErr.message?.includes("invalid_grant") ||
        sheetErr.response?.data?.error === "invalid_grant"
      ) {
        // Automatically mark Google Sheets as disconnected in Firestore
        await userRef.update({
          sheetsConnected: false,
          sheets_refresh_token: null,
        });

        return NextResponse.json(
          {
            error:
              "Your Google Sheets session has expired or was revoked. Please reconnect your Google account in Settings.",
          },
          { status: 400 }
        );
      }

      throw sheetErr; // Pass other errors to main catch block
    }
  } catch (err: any) {
    console.error("Create spreadsheet error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to create spreadsheet" },
      { status: 500 }
    );
  }
}