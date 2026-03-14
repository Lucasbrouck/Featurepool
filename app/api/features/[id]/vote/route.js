import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request, context) {
  try {
    const params = await context.params;
    const { id } = params;
    const { clientCode } = await request.json();
    
    const feature = await prisma.feature.findUnique({
      where: { id },
    });
    
    if (!feature) {
      return NextResponse.json({ error: "Feature not found" }, { status: 404 });
    }
    
    // Check for existing vote from the same client code (if provided)
    if (clientCode) {
      const existingVote = await prisma.vote.findFirst({
        where: {
          featureId: id,
          clientCode: clientCode,
        },
      });

      if (existingVote) {
        return NextResponse.json({ error: "Sua empresa já votou nesta postagem." }, { status: 409 });
      }
    }
    
    const vote = await prisma.vote.create({
      data: {
        featureId: id,
        clientCode: clientCode || null,
      },
    });
    
    return NextResponse.json(vote, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to cast vote" }, { status: 500 });
  }
}
