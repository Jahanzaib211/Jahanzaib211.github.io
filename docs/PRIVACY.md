# Analytics and privacy, for maintainers

The public text is in `content/cookies.part.html`, `privacy.part.html` and `pages-i18n.mjs`. Change all four languages together.

- Nothing is counted before Accept. Reject and a Global Privacy Control signal mean no.
- `alx_consent` holds the version and the answer. Raise the version in `src/consent.ts` when a service is added, so people are asked again.
- First-party counts hold event, path, source site, language and device. The console turns the address into a code that changes daily.
- Google Analytics `G-612W223T3P` loads once. Do not add the Tag Manager container `GTM-NZKD7T8C` too. It holds the same stream.
- Advertising and user data are denied in code. Keep Google signals and user-provided data off in the Google account.
- The address sent to Google leaves out the query string.
- The client space (`/client/`) loads no analytics. Its session cookie `__Secure-alx_client` belongs to novaops.alilabsx.com, path `/api/public/client`.
- Sign up is open to anyone, the way NOVA's is. The engine records the terms version and time, and a password reset link works once for 30 minutes and is kept only as a hash. Google sign-in runs on the server. The site loads no Google script for it, and the button is a plain link to `novaops.alilabsx.com/api/public/client/google/start`. Google sends back the name, the email and its verification, and the engine keeps the Google account number. The state cookie `__Secure-alx_client_state` lasts 10 minutes, path `/api/public/client/google`. The analytics consent does not cover it, because nothing reaches Google until the person clicks.
