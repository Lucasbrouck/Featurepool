import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { fuzzyMatch } from "@/lib/fuzzyMatch";

export async function GET() {
  try {
    const features = await prisma.feature.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        votes: {
          select: { clientCode: true }
        },
        _count: {
          select: { votes: true },
        },
      },
    });

    // Sort by votes count (descending)
    features.sort((a, b) => b._count.votes - a._count.votes);

    return NextResponse.json(features);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch features" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { title, description, tags, forceCreate, priority } = await request.json();
    
    if (!title || !description) {
      return NextResponse.json({ error: "Title and description are required" }, { status: 400 });
    }
    
    if (!forceCreate) {
      // Fuzzy check for existing features
      const existingFeatures = await prisma.feature.findMany({
        select: { id: true, title: true, description: true, _count: { select: { votes: true } } },
      });
      
      const similarFeatures = existingFeatures.filter(f => fuzzyMatch(f.title, title));
      
      if (similarFeatures.length > 0) {
        return NextResponse.json({ 
          error: "A similar feature already exists",
          similar: similarFeatures
        }, { status: 409 });
      }
    }
    
    const feature = await prisma.feature.create({
      data: {
        title,
        description,
        tags: tags || [],
        priority: priority || "desejavel",
        status: "sugerida",
      },
    });
    
    return NextResponse.json(feature, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create feature" }, { status: 500 });
  }
}
