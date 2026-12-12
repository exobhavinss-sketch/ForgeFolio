import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { readLocalStoredFile, verifyPrivateFileSignature } from "@/lib/storage";

export async function GET(
  request: Request,
  context: { params: Promise<{ key: string[] }> },
) {
  const { key } = await context.params;
  const objectKey = key.join("/");
  const url = new URL(request.url);
  const exp = url.searchParams.get("exp");
  const sig = url.searchParams.get("sig");

  const hasValidSignature = verifyPrivateFileSignature(objectKey, exp, sig);
  const admin = hasValidSignature ? null : await getCurrentAdmin();

  if (!hasValidSignature && !admin) {
    return NextResponse.json(
      { error: "Unauthorized access to private document." },
      { status: 403 },
    );
  }

  const file = readLocalStoredFile("private", objectKey);
  if (!file) {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(file.buffer), {
    status: 200,
    headers: {
      "Content-Type": file.mimeType,
      "Content-Disposition": `inline; filename="${file.fileName}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
