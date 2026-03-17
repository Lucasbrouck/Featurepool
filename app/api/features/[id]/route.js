import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(request, context) {
  try {
    const { id } = await context.params;
    const { status, priority } = await request.json();

    const data = {};
    if (status) {
      const validStatuses = ["sugerida", "planejada", "em desenvolvimento", "implantada"];
      if (!validStatuses.includes(status)) {
        return NextResponse.json({ error: "Invalid status" }, { status: 400 });
      }
      data.status = status;
    }

    if (priority) {
      const validPriorities = ["imprenscindivel", "desejavel", "perfumaria"];
      if (!validPriorities.includes(priority)) {
        return NextResponse.json({ error: "Invalid priority" }, { status: 400 });
      }
      data.priority = priority;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "Status or Priority is required" }, { status: 400 });
    }

    const updatedFeature = await prisma.feature.update({
      where: { id },
      data,
    });

    return NextResponse.json(updatedFeature);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to update feature status" }, { status: 500 });
  }
}
