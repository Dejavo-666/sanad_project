# Accounts to create first

STATUS: READY

No worker starts until every required account is ready and the line above says `STATUS: READY`.
Never write passwords or keys in this file. Keys go in `product/.env`, which is never saved to git.

| Account | Why the project needs it | Required? | Cost | Where to sign up | Key name in `.env` | Ready? |
|---|---|---|---|---|---|---|
| Google AI Studio (Gemini API key) with billing linked | The finished app's own AI: photos, guides, manual search, illustrations. Separate from your Gemini Pro sign-in | Yes. Needed from wave 6, but please prepare it now | Prepaid, from $5. I suggest $10, and expect $5-15 during the build | https://aistudio.google.com/apikey, then link billing to that key's project | `GEMINI_API_KEY` | At checkpoint A |
| Google account with Gemini Pro (Antigravity) | The worker that writes the app | Yes | You already have it | - | none | Yes, it passed the practice run |
| Claude | Planning and reviewing | Yes | You already have it | - | none | Yes |

**Agreed with the owner on 14 December 2026:** work starts now; the API key is added at checkpoint A. Phase 1 is tested with fixed sample answers until then.

## How to save the key
1. Make a plain text file named exactly `.env` in `projects\sanad\product\` (not `.env.txt`).
2. Put these lines in it, with your own key after the `=` sign:
   ```
   GEMINI_API_KEY=
   AI_DAILY_BUDGET_USD=2
   ```
3. Do not paste the key into the chat.

`AI_DAILY_BUDGET_USD` is the most the app may spend in a day. It is the app's own estimate, so also keep the prepaid amount small and leave automatic top-up off.

Good to know: the worker can read this file while it works. If you prefer, add the key only when checkpoint A is reached; then the live checks wait until that point.

## Not needed for this release
- **Hosting, database, domain, email delivery:** only when the app moves online.
- **Payment company (for example Stripe):** only when you want to sell plans.
- **Node.js:** a free program, not an account. See "Tools" in `PLAN.md`.
