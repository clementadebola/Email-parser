import { NextRequest, NextResponse } from "next/server";
import { db } from "../../lib/firebaseAdmin";
import { randomUUID } from "crypto";

//
// GET
// List Automations
//

export async function GET(req: NextRequest) {
  try {
    const uid = req.nextUrl.searchParams.get("uid");

    if (!uid) {
      return NextResponse.json(
        { error: "Missing uid" },
        { status: 400 }
      );
    }

    const snapshot = await db
      .collection("automations")
      .where("uid", "==", uid)
      .orderBy("createdAt", "desc")
      .get();

    const automations = snapshot.docs.map((doc) => doc.data());

    return NextResponse.json(automations);
  } catch (err: any) {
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

//
// POST
// Create Automation
//

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const id = randomUUID();

    const automation = {
      id,

      uid: body.uid,

      name: body.name,

      description: body.description,

      enabled: true,

      source: body.source,

      destination: body.destination,

      fields: body.fields,

      confidenceThreshold:
        body.confidenceThreshold,

      sheetId: body.sheetId || "",

      worksheet: body.worksheet || "",

      createdAt: new Date().toISOString(),

      updatedAt: new Date().toISOString(),
    };

    await db
      .collection("automations")
      .doc(id)
      .set(automation);

    return NextResponse.json(automation);
  } catch (err: any) {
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