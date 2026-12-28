# TechFoundry contact form

## Stop the legacy EmailJS route

In EmailJS, unlink and disable Auto-Reply `template_91m0s2q`. Retire Contact Us `template_1et4x9x` and the Auto-Reply template so neither can send. If the service is dedicated to this form, disconnect `service_nh51hwm` as well. Check Email History for abuse and review other templates on the same account for public recipient fields or linked replies. Old deployments and cached JavaScript can still call EmailJS directly until the provider-side configuration is retired.

## Create free-tier resources

1. Open the existing [Cloudflare Turnstile widget](https://dash.cloudflare.com/?to=/:account/turnstile) with site key `0x4AAAAAAHEDFjRE3fr3wFaM`. Confirm that `www.techfoundry.in` is an allowed hostname. Store its secret directly in Vercel as `TURNSTILE_SECRET_KEY`.
2. Create a dedicated [Upstash Redis Free](https://upstash.com/pricing/redis) database with eviction disabled. Copy the REST URL and read/write REST token. Use a Free account without a credit card. Adding a card can trigger an upgrade.
3. Create a [Resend Free](https://resend.com/pricing) account. Verify `techfoundry.in` using the sending DNS records shown by Resend. Keep the existing inbox and inbound DNS configuration. Create a sending-only API key restricted to that domain. The form sends from `notifications@techfoundry.in` to `team@techfoundry.in`. Do not enroll in a paid trial, add a card, or enable usage-based billing. [Resend Free terms](https://resend.com/legal/terms-of-service)
4. Use the existing Vercel project only if it is on an eligible no-charge plan. Hobby is restricted to personal or noncommercial use. Do not upgrade or enable priced WAF features to deploy this patch. If the project is ineligible, leave the legacy form disabled until you have a no-charge host and adapt the trusted ingress IP handling to that host. [Vercel Hobby terms](https://vercel.com/legal/terms)

## Environment variables

Add these to the **Production** environment in Vercel. Use a separate origin, widget, and Redis database if enabling staging. Keep production credentials out of previews.

| Variable | Value |
|---|---|
| `CONTACT_ORIGIN` | `https://www.techfoundry.in` for self-hosted production, or the exact site origin for staging. Vercel Production accepts only the two official TechFoundry origins. The apex redirects to `www`. |
| `VITE_TURNSTILE_SITE_KEY` | Optional public override. Production builds default to the existing widget. Use a separate site key for local development or staging. |
| `TURNSTILE_SECRET_KEY` | Turnstile secret for the same widget. |
| `UPSTASH_REDIS_REST_URL` | HTTPS REST URL from Upstash. |
| `UPSTASH_REDIS_REST_TOKEN` | Read/write REST token from Upstash. |
| `CONTACT_HASH_SECRET` | Stable random server secret. Generate with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Keep it stable across deploys so existing identity limits survive redeploys. |
| `RESEND_API_KEY` | Server-only sending key. |

Only the site key should use the `VITE_` prefix. Never commit credentials. Plain Vite preview serves static assets and does not run the function.

## Deploy and verify

1. Run `npm ci` and `npm test`. These checks use simulated providers and do not send live email.
2. Deploy the **repository** to the existing Vercel project with Vite, build command `npm run build`, and output directory `dist`. Vercel discovers `api/contact.js` from the repository root. Rebuild after adding the site key. An upload of just `dist` omits the endpoint. [Vercel web handlers](https://vercel.com/docs/functions/functions-api-reference)
3. On the canonical contact page, submit one controlled test using an address you own. Confirm exactly one message arrives at the team inbox and no visitor confirmation appears in Resend logs. Confirm the old EmailJS History stays quiet and both retired templates are unavailable.
4. Verify 403 on an invalid Turnstile proof and on a reused proof. On staging with separate resources, verify 429 for a fourth fresh-token submission from one IP in 15 minutes, for a second from one address within an hour, and when the global limits are reached. Use a different message to isolate the email limit from the 24-hour duplicate check. Remove a staging provider credential or stop that dependency and confirm that no mail is sent and requests fail closed.
5. If flood traffic threatens hosting quotas, use a free Vercel Firewall **Deny** rule on both `/api/contact` and `/api/contact/` as an emergency stop. The page retains the direct email link. The application limits protect mail and Redis state after CAPTCHA, so raw requests still consume hosting capacity if admitted by the platform. [Vercel firewall pricing](https://vercel.com/docs/vercel-firewall/vercel-waf/usage-and-pricing)

## Endpoint audit

| Surface | Result |
|---|---|
| Old browser-to-EmailJS path | Public IDs let callers reach provider templates without the site. The client now posts to its own server. Remote retirement is required. |
| `POST /api/contact/` | Requires a bounded JSON request, exact origin, platform-provided IP and a successful Cloudflare Siteverify check for the configured hostname and `contact` action. Cloudflare enforces token expiry and single use. Redis reserves capacity atomically before delivery. |
| Notification delivery | The sender and recipient are fixed. Only an allowlisted topic enters the subject. The server renders escaped HTML and a plain-text alternative. Reply-To uses the validated visitor address, whose ownership is unverified. No confirmation email is sent. |
| Direct email links | Expose the existing team mailbox to ordinary mail. They do not send via the application and are outside the form limits. |

Limits are rolling windows of 3 per IP per 15 minutes, 1 per case-folded email per hour, 10 total per hour and 30 total per 24 hours. Normalized matching messages from the same address and topic are suppressed for 24 hours. Redis stores expiring keyed digests, timestamps and request IDs. Delivery failures retain the reservation because a timeout can occur after the provider accepts a message. If either verification or Redis fails, delivery stops. The server makes no automatic retries and the maximum form volume stays below the documented Resend Free sending quota.

The IP check relies on [Vercel overwriting `x-forwarded-for`](https://vercel.com/docs/headers/request-headers). Keep the canonical domain directly served by Vercel for this configuration. An external proxy may cause Vercel to see shared proxy IPs. Do not trust arbitrary client headers to work around this.
