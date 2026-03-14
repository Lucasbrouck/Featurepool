import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // Get all features to extract tags
    const features = await prisma.feature.findMany({
      select: { tags: true },
    });
    
    // Flatten and get unique tags
    const allTags = features.flatMap(f => f.tags);
    const uniqueTags = [...new Set(allTags)];
    
    return NextResponse.json(uniqueTags);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch tags" }, { status: 500 });
  }
}
