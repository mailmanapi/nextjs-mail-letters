import { verifyWebhook } from "mailmanapi";

/** Printed, mailed, delivered, returned: MailmanAPI calls this address at every step. */
export async function POST(request: Request) {
  let event;
  try {
    event = verifyWebhook(await request.text(), request.headers, process.env.MAILMANAPI_WEBHOOK_SECRET ?? "");
  } catch {
    return new Response("Bad signature", { status: 400 });
  }
  // The same event can come twice: skip an event.id you have already handled.
  if ("reference" in event.data) console.log(event.type, event.data.reference, event.data.tracking_number);
  return new Response(null, { status: 204 });
}
