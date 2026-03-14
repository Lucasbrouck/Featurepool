import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(request, context) {
  try {
    const { id } = await context.params;
    const { status } = await request.json();

    if (!status) {
      return NextResponse.json({ error: "Status is required" }, { status: 400 });
    }

    const validStatuses = ["planejada", "em desenvolvimento", "implantada"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const updatedFeature = await prisma.feature.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json(updatedFeature);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to update feature status" }, { status: 500 });
  }
}
