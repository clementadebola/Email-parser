import { NextRequest, NextResponse } from "next/server";
import { db } from "../../../lib/firebaseAdmin";
import {
  fetchLatestEmails,
  getEmail,
  getHeader,
  getPlainText,
} from "../../../lib/gmail";

export async function POST(req: NextRequest) {
  try {
    const { uid } = await req.json();

    const user = await db
      .collection("users")
      .doc(uid)
      .get();

    if (!user.exists) {
      return NextResponse.json(
        {
          error: "User not found",
        },
        {
          status: 404,
        }
      );
    }

    const refreshToken =
      user.data()?.gmail_refresh_token;

    if (!refreshToken) {
      return NextResponse.json(
        {
          error: "No Gmail connected",
        },
        {
          status: 400,
        }
      );
    }

    const emails = await fetchLatestEmails(
      refreshToken,
      5
    );

    const results = [];

    for (const email of emails) {
      const full = await getEmail(
        refreshToken,
        email.id!
      );

      results.push({
        id: email.id,
        subject: getHeader(full, "Subject"),
        from: getHeader(full, "From"),
        body: getPlainText(full.payload),
      });
    }

    return NextResponse.json(results);
  } catch (err: any) {
    console.error(err);

    return NextResponse.json(
      {
        error: err.message,
      },
      {
        status: 500,
      }
    );
  }
}
