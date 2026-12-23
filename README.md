# What makes studying hard?

An anonymous survey for students, parents and teachers, in English and Hindi.
Next.js, hosted on Vercel, with answers stored in Neon Postgres.

| Page | Who it is for |
| --- | --- |
| `/` | Start page: choose student, parent or teacher |
| `/s/student`, `/s/parent`, `/s/teacher` | Direct link to one survey |
| `/about` | Parent information: privacy and every student question |
| `/results` | Your private results and CSV download |

## Set it up

1. **Neon:** create a project, open **Connect** and copy the pooled connection string.
2. **On your computer:** you need Node 20.9 or newer.

   ```
   npm install
   cp .env.example .env.local
   ```

   Fill in the three values in `.env.local`, then:

   ```
   npm run db:setup
   npm run dev
   ```

   Open http://localhost:3000. (Instead of `db:setup`, you can paste `schema.sql` into the Neon SQL Editor.)
3. **Vercel:** push this folder to a private GitHub repo and import it in Vercel. Add the same three
   environment variables, then deploy. If you change `NEXT_PUBLIC_CONTACT_EMAIL` later, redeploy.
4. Send one test answer on the live site and check it appears at `/results`. Delete it in the Neon SQL Editor:
   `delete from responses;` (this deletes everything, so only do it before you start collecting).

## Share it

Add `?from=` to tell groups apart, and `&lang=hi` to open in Hindi:

- `https://YOUR-SITE/s/student?from=nagpur-ngo&lang=hi`
- `https://YOUR-SITE/s/teacher?from=school-a`

Use a general tag, not a school's real name. A very small group could make a person identifiable.

## Before real students use it

- Set `NEXT_PUBLIC_CONTACT_EMAIL` to an adult's address. Parents need someone to ask.
- Ask a fluent Hindi speaker to read the Hindi version, and try it with one or two students.
- Consent is a self-declaration on screen. For schools and NGOs, have staff collect signed parent consent too,
  and check what your target journal and Indian data protection rules require for under-18s.
- In the Vercel dashboard, add a Firewall rate limit rule for `/api/responses` to block spam.
- The app saves no IP addresses, but like any host, Vercel handles them and keeps short-lived request logs.
- The survey promises that answers are deleted when the project ends. Put a date in your calendar.

## Change things

- Questions and Hindi wording: `lib/surveys.ts`. Don't rename an `id` once you have answers.
- Names, consent and other text: `lib/copy.ts`
- Colours and layout: `app/globals.css`
