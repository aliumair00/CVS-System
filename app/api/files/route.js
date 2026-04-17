import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const files = await prisma.file.findMany({
      orderBy: {
        uploadedAt: "desc",
      },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    return NextResponse.json(files);
  } catch (error) {
    console.error("Fetch files error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
