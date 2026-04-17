import prisma from "@/lib/prisma";
import fs from "fs";
import path from "path";
export async function DELETE(request, { params }) {
  const { id } = await params;
  const fileId = parseInt(id);

  if (isNaN(fileId)) {
    return Response.json({ error: "Invalid file ID" }, { status: 400 });
  }

  try {
    // 1. Get file path before deleting from DB
    const fileRecord = await prisma.file.findUnique({
      where: { id: fileId },
      select: { filePath: true },
    });

    if (!fileRecord) {
      return Response.json({ error: "File not found" }, { status: 404 });
    }

    // 2. Delete from Database (Cascades to Products)
    await prisma.file.delete({
      where: { id: fileId },
    });

    // 3. Delete physical file from uploads folder
    if (fileRecord.filePath) {
      const absolutePath = path.join(process.cwd(), fileRecord.filePath);
      if (fs.existsSync(absolutePath)) {
        fs.unlinkSync(absolutePath);
        console.log(`Physically deleted: ${absolutePath}`);
      }
    }

    return Response.json({ success: true, message: "File and products deleted successfully" });
  } catch (error) {
    console.error("Delete Error:", error);
    return Response.json({ error: "Failed to delete file" }, { status: 500 });
  }
}
