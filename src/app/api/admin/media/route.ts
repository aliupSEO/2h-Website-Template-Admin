import { NextResponse } from "next/server";
import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { ADMIN_VIEW_ONLY, getAdminSession, viewOnlyResponse } from "@/lib/auth";
import { addMediaItem, readCmsDb, UPLOADS_DIR } from "@/lib/cms-store";
import type { MediaItem } from "@/lib/types";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
  "image/avif": ".avif",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
};

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await readCmsDb();
  return NextResponse.json({ media: db.media });
}

export async function POST(request: Request) {
  if (ADMIN_VIEW_ONLY) return viewOnlyResponse();
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const alt = String(formData.get("alt") ?? "").trim();
    const caption = String(formData.get("caption") ?? "").trim();

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please attach an image file." },
        { status: 400 }
      );
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        {
          error:
            "Unsupported file format. Use PNG, JPG, WebP, GIF, AVIF, SVG, MP4, WebM, or MOV.",
        },
        { status: 400 }
      );
    }

    const isVideo = file.type.startsWith("video/");
    const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
    if (file.size > maxBytes) {
      return NextResponse.json(
        {
          error: isVideo
            ? "Video exceeds the 50 MB limit."
            : "Image exceeds the 10 MB limit.",
        },
        { status: 400 }
      );
    }

    await fs.mkdir(UPLOADS_DIR, { recursive: true });

    const baseName = file.name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 40);

    const uniqueSuffix = crypto.randomBytes(5).toString("hex");
    const filename = `${baseName || "image"}-${uniqueSuffix}${ext}`;
    const targetPath = path.join(UPLOADS_DIR, filename);

    const arrayBuffer = await file.arrayBuffer();
    await fs.writeFile(targetPath, Buffer.from(arrayBuffer));

    const item: MediaItem = {
      id: `media-${crypto.randomBytes(6).toString("hex")}`,
      filename,
      originalName: file.name,
      url: `/uploads/${filename}`,
      mimeType: file.type,
      size: file.size,
      alt: alt || file.name.replace(/\.[^.]+$/, ""),
      caption,
      uploadedAt: new Date().toISOString(),
    };

    await addMediaItem(item);
    return NextResponse.json({ item }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to upload image." },
      { status: 500 }
    );
  }
}
