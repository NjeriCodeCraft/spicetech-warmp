# Little by Little — To-Do Lists

A responsive to-do list app built for the SpiceTech warm-up exercise. Users create private lists, add items, edit them, and mark them complete.

## Stack

- Next.js App Router and TypeScript
- Tailwind CSS
- Supabase Auth and PostgreSQL with Row Level Security
- Vercel deployment target

## Team contributions

- **Ann — Task 1:** Authentication, sessions, and route protection
- **Brandon — Task 2:** Private list creation, rename, and deletion
- **Faith — Task 3:** Item creation, editing, completion, and deletion
- **Testing and QA:** Hellen and Martin

## Run locally

1. Install dependencies with `npm install`.
2. Create `.env.local` in the project root with your Supabase project values:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
   ```

3. In the Supabase SQL editor, run [`supabase/schema.sql`](supabase/schema.sql).
4. Start the development server with `npm run dev` and open <http://localhost:3000>.

Never commit `.env.local` or a Supabase service-role key. The browser and server code use the public publishable key with the signed-in user's session; PostgreSQL Row Level Security enforces ownership.

## Features

- Email and password sign-up, sign-in, sign-out, and persisted Supabase sessions
- Password confirmation during sign-up and clear validation feedback
- Private lists with create, rename, and confirmed delete
- Items with create, inline edit, done/open toggle, delete, and open/done filters
- Per-list open/done counts, progress display, responsive layouts, and reduced-motion styling
- Server-side Supabase reads and mutations with user ownership checks and RLS

## Checks

- `npm run lint`
- `npx tsc --noEmit`
- `npx next build --webpack`

Hellen and Martin handled testing and QA. The repository does not currently include an automated end-to-end test runner.

## Deployment and submission status

The app is configured for a Vercel deployment, but a public deployment URL and a dedicated judging account still need to be created and verified. After deployment, create the judging account through the sign-up page, add sample lists and a mix of open and completed items, then share its credentials with the judges through the team's approved private channel. Do not put the password in this repository.

## Known limitations

- Email confirmation behavior depends on the Supabase Auth settings for the project.
- Live deployment and cross-account access should be checked against the team's Supabase project before submission.

