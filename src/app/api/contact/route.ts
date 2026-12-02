import { SITE_URL } from "@/lib/site";
import { sql } from "drizzle-orm";
import { contactMessages } from "@/db/schema";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const error = (status: number, message: string) => Response.json({ ok: false, error: message }, { status });
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin && origin !== new URL(SITE_URL).origin)
    return error(403, "Please use the contact form on this site.");
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json")
    return error(415, "Expected JSON.");
  const reader = request.body?.getReader();
  if (!reader) return error(400, "Missing request.");
  let body: Record<string, unknown>;
  try {
    const chunks: Uint8Array[] = [];
    let bytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 32768) { await reader.cancel(); return error(413, "Message is too large."); }
      chunks.push(value);
    }
    body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!body || typeof body !== "object" || Array.isArray(body)) return error(400, "Invalid form.");
    if (body.website) return Response.json({ ok: true });
    if (["name", "email", "message"].some(key => typeof body[key] !== "string") ||
        (body.subject != null && typeof body.subject !== "string")) return error(400, "Invalid form fields.");
  } catch {
    return error(400, "Invalid request.");
  }

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const subject = String(body.subject ?? "").trim();
  const message = String(body.message ?? "").trim();

  const errors: Record<string, string> = {};
  if (name.length < 2 || name.length > 120) errors.name = "Please enter your name (2–120 characters).";
  if (!EMAIL_RE.test(email) || email.length > 200) errors.email = "Please enter a valid email address.";
  if (subject.length > 160) errors.subject = "Subject is too long (max 160 characters).";
  if (message.length < 10 || message.length > 5000) errors.message = "Message must be between 10 and 5,000 characters.";
  if (Object.keys(errors).length) return Response.json({ ok: false, errors }, { status: 422 });

  try {
    const { db } = await import("@/db");
    const saved = await db.transaction(async tx => {
      // Serialize the short check-and-insert across all application instances.
      await tx.execute(sql`select pg_advisory_xact_lock(19483211)`);
      const [recent] = await tx.select({
        total: sql<number>`count(*)::int`,
        sender: sql<number>`count(*) filter (where lower(${contactMessages.email}) = lower(${email}))::int`,
      }).from(contactMessages).where(sql`${contactMessages.createdAt} > now() - interval '10 minutes'`);
      if (recent.sender >= 3 || recent.total >= 100) return false;
      await tx.insert(contactMessages).values({ name, email, subject: subject || null, message });
      return true;
    });
    if (!saved) return Response.json({ ok: false, error: "Too many messages. Try again in ten minutes." },
      { status: 429, headers: { "Retry-After": "600" } });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: "We couldn't save your message. Please try again later." }, { status: 500 });
  }
}
