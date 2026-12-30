import { MailmanAPI } from "mailmanapi";

/** The address your letters come from. Put yours here. */
export const FROM = { name: "Alder Bike Works", line1: "206 Washington St SW", city: "Atlanta", state: "GA", zip: "30334" };

/** With MAILMANAPI_KEY, your key. Without one, a free test key: letters run the whole way, and nothing is printed or charged. */
export async function mailman() {
  if (process.env.MAILMANAPI_KEY) return new MailmanAPI();
  if (process.env.NODE_ENV === "production") throw new Error("Set MAILMANAPI_KEY. Without it no letter is mailed.");
  globalThis.testKey ??= new MailmanAPI().createTestKey();
  return new MailmanAPI({ apiKey: (await globalThis.testKey).key });
}

/**
 * Mails one letter. `id` is your own number for it: send the same one again and it is still mailed and charged once.
 * @param {{ id: string, to: { name: string, line1: string, line2?: string, city: string, state: string, zip: string }, text: string }} letter
 */
export async function mailLetter({ id, to, text }) {
  const client = await mailman();
  return client.createMail({
    product: "letter",
    service: "first_class", // or "certified", or "certified_err" for the signed receipt
    from: FROM,
    to,
    document: { text }, // or { html }, { pdf_url }, { pdf_base64 }, { docx_base64 }
    reference: id,
    send: true,
    hold_on_warning: true, // a doubtful address or a blank left in the text waits for you
    max_total_cents: 500, // never pay more than $5.00 for one letter
  }, { idempotencyKey: `letter-${id}` });
}
