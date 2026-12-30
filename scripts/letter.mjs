// npm run letter: one test letter, all the way to delivered.
import { mailLetter, mailman } from "../lib/mail.mjs";

if (process.env.MAILMANAPI_KEY?.startsWith("mm_live_")) {
  console.error("This would mail a real letter. Unset MAILMANAPI_KEY, or use a test key.");
  process.exit(1);
}
const letter = await mailLetter({
  id: `test-${Date.now()}`,
  to: { name: "Nora Feld", line1: "1600 Pennsylvania Ave NW", city: "Washington", state: "DC", zip: "20500" },
  text: "Dear Nora,\n\nYour bike is ready. We're open until 6.\n\nAlder Bike Works",
});
console.log(letter.id, letter.state);
const done = await (await mailman()).simulate(letter.id, "delivered");
console.log(done.id, done.state);
console.log("The PDF we'd print:", done.preview_url);
