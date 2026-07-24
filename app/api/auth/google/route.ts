import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const uid = searchParams.get("uid") || "TEST_USER_UID_FALLBACK";
  const service = searchParams.get("service"); // optional: "email" | "sheets"

  const rootUrl = "https://accounts.google.com/o/oauth2/v2/auth";

  const emailScopes = [
    "https://www.googleapis.com/auth/userinfo.email",
    "https://www.googleapis.com/auth/gmail.readonly",
  ];
  const sheetsScopes = [
    "https://www.googleapis.com/auth/userinfo.email",
    "https://www.googleapis.com/auth/spreadsheets",
  ];

  const scopes =
    service === "email" ? emailScopes : service === "sheets" ? sheetsScopes : [...emailScopes, ...sheetsScopes];

  const queryParams = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback/google`,
    response_type: "code",
    access_type: "offline",
    prompt: "consent",
    scope: scopes.join(" "),
    state: uid, // ✅ plain uid only — no "::" encoding, nothing to get out of sync
  });

  return NextResponse.redirect(`${rootUrl}?${queryParams.toString()}`);
  
}