import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { requireApi } from "@/lib/auth";
import { audit, mutateDb, UPLOAD_DIR } from "@/lib/db/store";
import { getBackendSupabase, isSupabaseConfigured } from "@/lib/supabase/server";
import { fail, ok } from "@/lib/api";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_DOC_BYTES = 10 * 1024 * 1024; // 10 MB
const MEDIA_BUCKET = "wrv-media";

function detectFileType(buf: Buffer, allowPdf: boolean): { ext: string; mime: string } | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return { ext: "png", mime: "image/png" };
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) return { ext: "gif", mime: "image/gif" };
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ext: "webp", mime: "image/webp" };
  }
  if (allowPdf && buf.subarray(0, 5).toString("ascii") === "%PDF-") {
    return { ext: "pdf", mime: "application/pdf" };
  }
  return null;
}

export async function POST(req: Request) {
  const auth = await requireApi("uploads:write", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return fail("Expected multipart/form-data upload.", 400);
  }

  const file = formData.get("file");
  if (!(file instanceof File)) return fail("No file provided.", 400);
  if (file.size === 0) return fail("File is empty.", 400);

  const category =
    String(formData.get("folder") || "general")
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "")
      .slice(0, 24) || "general";
  const allowPdf = category === "resources" || String(formData.get("kind") || "") === "document";
  const maxBytes = allowPdf ? MAX_DOC_BYTES : MAX_IMAGE_BYTES;
  if (file.size > maxBytes) {
    return fail(`File exceeds the ${Math.round(maxBytes / (1024 * 1024))} MB limit.`, 413);
  }

  const buf = Buffer.from(await file.arrayBuffer());
  const detected = detectFileType(buf, allowPdf);
  if (!detected) {
    return fail(
      allowPdf
        ? "Unsupported file format. Please upload a valid PDF, JPG, PNG, WebP or GIF file."
        : "Unsupported file format. Please upload a valid JPG, PNG, WebP or GIF image.",
      415
    );
  }

  const filename = `${category}-${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${detected.ext}`;
  let url: string;

  if (isSupabaseConfigured()) {
    const client = await getBackendSupabase();
    const objectPath = `${category}/${filename}`;
    const { error } = await client.storage.from(MEDIA_BUCKET).upload(objectPath, buf, {
      contentType: detected.mime,
      cacheControl: "31536000",
      upsert: false,
    });
    if (error) {
      return fail(`Cloud image upload failed: ${error.message}`, 502);
    }
    const { data: pub } = client.storage.from(MEDIA_BUCKET).getPublicUrl(objectPath);
    url = pub.publicUrl;
  } else {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.writeFile(path.join(UPLOAD_DIR, filename), buf);
    url = `/media/uploads/${filename}`;
  }

  await mutateDb((db) => {
    audit(db, auth.session, {
      action: "UPLOAD",
      entity: "upload",
      entity_id: filename,
      summary: `Uploaded ${detected.mime} (${Math.round(file.size / 1024)} KB) to ${url}.`,
    });
  });

  return ok({ url, filename, mime: detected.mime, size: file.size }, 201);
}
