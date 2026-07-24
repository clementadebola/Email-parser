import { NextRequest, NextResponse } from "next/server";

import { db } from "../../../../lib/firebaseAdmin"


export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const code = searchParams.get("code");
  const uid = "TEST_USER_UID_FALLBACK"; 

  if (!code) {
    return NextResponse.json({ error: "No code from Zoho" }, { status: 400 });
  }

  try {
    const tokenResponse = await fetch("https://accounts.zoho.com/oauth/v2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.ZOHO_CLIENT_ID!,
        client_secret: process.env.ZOHO_CLIENT_SECRET!,
        redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback/zoho`,
        grant_type: "authorization_code",
      }),
    });

    const tokens = await tokenResponse.json();

    if (tokens.error) throw new Error(tokens.error);

    await db.collection("users").doc(uid).set({
      emailConnected: true,
      connectedEmailProvider: "zoho",
      zoho_refresh_token: tokens.refresh_token,
      updatedAt: new Date().toISOString()
    }, { merge: true });

    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/dashboard?sync=success`);
  } catch (error: any) {
    console.error("Zoho OAuth Error:", error);
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/dashboard?sync=failed`);
  }
}