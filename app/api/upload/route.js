import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import fs from "fs";
import path from "path";
import crypto from "crypto";

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const fileName = file.name;
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Save file to disk
    const uploadDir = path.join(process.cwd(), "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Use unique filename to avoid collisions
    const uniqueFileName = `${crypto.randomUUID()}-${fileName}`;
    const filePath = path.join(uploadDir, uniqueFileName);
    fs.writeFileSync(filePath, buffer);

    // Provide relative path that docker container will mount
    const relativeFilePath = `uploads/${uniqueFileName}`;

    // Create File record with status pending and filePath
    const dbFile = await prisma.file.create({
      data: {
        fileName: fileName,
        filePath: relativeFilePath,
        status: "Pending",
      },
    });

    return NextResponse.json({
      success: true,
      fileId: dbFile.id,
      message: "File uploaded successfully and queued for background processing.",
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
