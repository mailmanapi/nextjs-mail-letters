import { notFound } from "next/navigation";
import { mailLetter, mailman } from "../lib/mail.mjs";

export const dynamic = "force-dynamic";
/** A page to try it on your own machine. Once the app can mail real letters, it's gone, so no visitor can send one. */
const trying = () => process.env.NODE_ENV !== "production" && !process.env.MAILMANAPI_KEY?.startsWith("mm_live_");

export default async function Page({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  if (!trying()) notFound();
  const { sent } = await searchParams;
  const letter = sent ? await (await mailman()).getMail(sent) : null;
  return <main>
    <h1>Mail a test letter</h1>
    <p>Nothing is printed or charged.</p>
    <form action={send}>
      <textarea name="text" rows={7} style={{ width: "100%", font: "inherit" }} defaultValue={"Dear Nora,\n\nYour bike is ready.\n\nAlder Bike Works"} />
      <button style={{ font: "inherit" }}>Mail it</button>
    </form>
    {letter && <p>{letter.id}: <b>{letter.state}</b>. <a href={letter.preview_url}>See the PDF</a></p>}
  </main>;
}

async function send(form: FormData) {
  "use server";
  if (!trying()) return;
  const { redirect } = await import("next/navigation");
  const letter = await mailLetter({
    id: `try-${Date.now()}`,
    to: { name: "Nora Feld", line1: "1600 Pennsylvania Ave NW", city: "Washington", state: "DC", zip: "20500" },
    text: String(form.get("text")),
  });
  await (await mailman()).simulate(letter.id, "delivered");
  redirect(`/?sent=${letter.id}`);
}
