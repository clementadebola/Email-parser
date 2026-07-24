import { NextRequest, NextResponse } from "next/server";
import { db } from "../../../../lib/firebaseAdmin";

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const code = searchParams.get("code");
  const stateUid = searchParams.get("state"); // plain uid

  if (!code) {
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/dashboard?sync=failed&msg=no_code`);
  }

  if (!stateUid || stateUid === "TEST_USER_UID_FALLBACK") {
    console.error("⚠️ Security Warning: state tracking identifier was omitted or fallback triggered");
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/dashboard?sync=failed&msg=invalid_session_state`);
  }

  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback/google`,
        grant_type: "authorization_code",
      }),
    });

    const tokens = await tokenResponse.json();
    if (tokens.error) {
      throw new Error(tokens.error_description || `Token exchange failed: ${tokens.error}`);
    }

    const grantedScope: string = tokens.scope || "";
    const gotGmail = grantedScope.includes("gmail.readonly");
    const gotSheets = grantedScope.includes("spreadsheets");

    const userRef = db.collection("users").doc(stateUid);
    const userSnap = await userRef.get();
    const existingUserData = userSnap.exists ? userSnap.data() : {};

    // Determine the single active refresh token to use across services
    const newlyReceivedToken = tokens.refresh_token;
    const existingGmailToken = existingUserData?.gmail_refresh_token;
    const existingSheetsToken = existingUserData?.sheets_refresh_token;

    // Fallback order: new token > existing gmail token > existing sheets token
    const activeRefreshToken = newlyReceivedToken || existingGmailToken || existingSheetsToken;

    if (!activeRefreshToken) {
      throw new Error("Google did not return a refresh token and no existing token was found. Please disconnect and reconnect your Google account.");
    }

    const updatePayload: Record<string, any> = {
      updatedAt: new Date().toISOString(),
    };

    if (gotGmail) {
      updatePayload.emailConnected = true;
      updatePayload.connectedEmailProvider = "gmail";
      updatePayload.gmail_refresh_token = activeRefreshToken;
    }

    if (gotSheets) {
      updatePayload.sheetsConnected = true;
      updatePayload.connectedSheetsProvider = "google-sheets";
      updatePayload.sheets_refresh_token = activeRefreshToken;
    }

    await userRef.set(updatePayload, { merge: true });

    const serviceForRedirect = gotGmail && gotSheets ? "both" : gotGmail ? "email" : gotSheets ? "sheets" : "unknown";

    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/dashboard?sync=success&service=${serviceForRedirect}`);
  } catch (error: any) {
    console.error("Google OAuth API Handshake Error:", error);
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?sync=failed&msg=${encodeURIComponent(error.message || "Token exchange failed")}`
    );
  }
}