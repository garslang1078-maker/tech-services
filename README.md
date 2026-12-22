# Static website (HTML, CSS, JavaScript) + Supabase
1. In Supabase, run `supabase/schema.sql` in the SQL Editor (it also creates the `media` storage bucket).
2. Put your project URL and anon key in `config.js`. Never put the service role key anywhere.
3. Create a user in Supabase Authentication, turn off public sign-ups, then run:
   `update profiles set role='admin' where id=(select id from auth.users where email='you@example.com');`
4. Run locally: in this folder run `npx serve .` (or use the VS Code Live Server extension) and open `index.html`. Admin is at `/admin.html`.
5. Deploy: upload the folder to Netlify, Vercel or any static host.
Admin security is enforced by Supabase row level security, not by this page.
Admin lists are comma separated. Replace bracketed placeholders and the legal pages before launch.
