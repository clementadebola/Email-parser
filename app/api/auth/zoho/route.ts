import { NextResponse } from "next/server";

export async function GET() {
  const rootUrl = "https://accounts.zoho.com/oauth/v2/auth";
  
  const options = {
    scope: "ZohoMail.messages.READ,ZohoMail.accounts.READ",
    client_id: process.env.ZOHO_CLIENT_ID!,
    response_type: "code",
    access_type: "offline",         // 🔥 CRITICAL: Requests persistent token access for backend loops
    prompt: "consent",
    redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback/zoho`,
  };

  const qs = new URLSearchParams(options);
  return NextResponse.redirect(`${rootUrl}?${qs.toString()}`);
}