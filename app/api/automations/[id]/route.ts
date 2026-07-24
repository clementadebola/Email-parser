import { NextRequest, NextResponse } from "next/server";
import { db } from "../../../lib/firebaseAdmin";

//
// GET ONE
//

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const doc = await db
    .collection("automations")
    .doc(id)
    .get();

  if (!doc.exists) {
    return NextResponse.json(
      {
        error: "Automation not found",
      },
      {
        status: 404,
      }
    );
  }

  return NextResponse.json(doc.data());
}

//
// UPDATE
//

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const body = await req.json();

  await db
    .collection("automations")
    .doc(id)
    .update({
      ...body,
      updatedAt: new Date().toISOString(),
    });

  return NextResponse.json({
    success: true,
  });
}

//
// DELETE
//

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  await db
    .collection("automations")
    .doc(id)
    .delete();

  return NextResponse.json({
    success: true,
  });
}