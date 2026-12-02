# Sign-in, user menu & attribution

## Sign-in

- **U1.** Accountable requires sign-in. Signed out, every page shows the sign-in screen and every `/api` route refuses with `401`.
- **U2.** Sign-in uses Supabase Auth with email and password. There is no sign-up page; team members are added in the Supabase dashboard.
- **U3.** The browser holds only the Supabase publishable key (`SUPABASE_PUBLISHABLE_KEY`). Every API request sends the user's access token, and the backend verifies it and derives the current user from the token—never from the request body or query.
- **U4.** End-to-end tests and `ui-check` sign in without real passwords and never touch Supabase.

## User menu

- **U5.** A menu under the signed-in user's initials sits in the top bar.
- **U6.** The menu holds:
  - **Theme:** Light, Dark, or System (defaulting to Light, or System if chosen). System follows the device's `prefers-color-scheme` setting.
  - **Sign out:** signs the user out and returns to the sign-in screen.

## Attribution

- **U7.** Every organization, contact, deal and activity records who added it and who last changed it.
- **U8.** Record pages and activities show who added them.
