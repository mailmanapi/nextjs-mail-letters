# Mail letters from Next.js

Your app sends the text and an address, and a real paper letter goes out by US mail.

```bash
git clone https://github.com/mailmanapi/nextjs-mail-letters && cd nextjs-mail-letters && npm install && npm run letter
```

That gets a free test key, sends one letter and takes it to delivered. You see the PDF we'd print. There's no account to make, and nothing
is printed or charged.

`npm run dev` opens a page where you type a letter and send it, still as a test.

## Send one from your own system

```bash
curl http://localhost:3000/api/letters -H "Content-Type: application/json" -d '{
  "id": "INV-1042",
  "to": { "name": "Nora Feld", "line1": "1600 Pennsylvania Ave NW", "city": "Washington", "state": "DC", "zip": "20500" },
  "text": "Dear Nora,\n\nYour bike is ready.\n\nAlder Bike Works"
}'
```

| File | What it does |
| --- | --- |
| `lib/mail.mjs` | `mailLetter({ id, to, text })`, and your return address |
| `app/api/letters/route.ts` | Takes a letter from your system. In production it asks for `LETTERS_SECRET` |
| `app/api/mail-events/route.ts` | Hears when a letter is printed, mailed, delivered or returned |

## Mail real letters

1. Make an account at [mailmanapi.com](https://mailmanapi.com/account) and add funds.
2. Create a live key and choose "My program" under "Who approves each letter?", with a monthly cap.
3. Set `MAILMANAPI_KEY` and `LETTERS_SECRET` where your app runs. `.env.example` lists them.
4. Put your return address in `lib/mail.mjs`.

One page by First-Class is $1.49 with postage, and there's no monthly fee: [all prices](https://mailmanapi.com/rates).
You can cancel a letter for 30 minutes after it's sent.

## What keeps it safe

- **Once.** Each letter goes out under your own number for it. Send the same one again and it's still mailed and charged once.
- **Held, not mailed.** If USPS doesn't know the address, or a blank like `[Name]` is still in the text, the letter waits as a draft and you get
  a link to look at it.
- **A price limit.** `max_total_cents` stops a letter that would cost more than you expect.

The API: [mailmanapi.com/developers/api](https://mailmanapi.com/developers/api). MailmanAPI prints the letter, puts it in an envelope and hands it to
USPS. US addresses only.
