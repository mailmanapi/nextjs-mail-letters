import { timingSafeEqual } from "node:crypto";
import { MailmanAPIError } from "mailmanapi";
import { mailLetter } from "../../../lib/mail.mjs";

/** Only your own system may mail letters: it sends LETTERS_SECRET as a Bearer token. */
function allowed(request: Request) {
  const secret = process.env.LETTERS_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production";
  const sent = Buffer.from(request.headers.get("authorization") ?? ""), want = Buffer.from(`Bearer ${secret}`);
  return sent.length === want.length && timingSafeEqual(sent, want);
}

/** POST { id, to: { name, line1, city, state, zip }, text } */
export async function POST(request: Request) {
  if (!allowed(request)) return Response.json({ error: "Not allowed" }, { status: 401 });
  const { id, to, text } = await request.json().catch(() => ({}));
  if (!id || !to || !text) return Response.json({ error: "Send id, to and text." }, { status: 400 });
  try {
    const letter = await mailLetter({ id: String(id), to, text });
    return Response.json({ mail_id: letter.id, state: letter.state, preview: letter.preview_url });
  } catch (error) {
    if (!(error instanceof MailmanAPIError)) throw error;
    // Held letters are kept as drafts: open approval_url to look at one and send it.
    return Response.json({ error: error.message, approval_url: error.draft?.approval_url }, { status: error.status || 502 });
  }
}
