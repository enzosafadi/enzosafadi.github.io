# Perspectives voting — pending Cloudflare activation

The public site is GitHub Pages; it cannot persist visitor votes by itself.
This Worker and D1 schema are intended for a separately deployed Cloudflare
Worker with a D1 binding named DB and a Turnstile secret variable named
TURNSTILE_SECRET. No voting totals will be presented until the service is live.

## Before activation

1. Sign in to the website owner's existing Cloudflare account using the owner's
   preferred secure authentication method. Confirm the free-plan quotas and
   resource names before creating anything that might incur a charge.
2. Create a dedicated D1 database, apply schema.sql, and deploy worker.mjs
   with a DB binding. Do not reuse the assessment collector or its database.
3. Create a Turnstile widget restricted to enzosafadi.com and configure its
   secret as the Worker's encrypted TURNSTILE_SECRET. Never publish this secret.
4. Add the verified HTTPS Worker endpoint and the *public* Turnstile site key to
   perspectives/voting/config.js. Deploy through the owner's normal PR flow.
5. Verify aggregate counts and test like, repeated like, switching to dislike,
   invalid input, disallowed origins, an invalid verification token, and
   a second browser. Remove the test vote row using a known test identifier
   before enabling public use, or test with an isolated database first.

Each browser creates a random UUID in localStorage. The Worker stores a
per-article SHA-256 digest of the UUID and a choice; it does not store names,
emails, raw UUIDs or IP addresses. Turnstile verifies each vote to reduce
automated abuse. A visitor can change a vote; the primary key prevents the
same browser identifier from incrementing the total repeatedly. Clearing
browser storage or using another browser may permit an additional vote, so
the feature is not a verified-person polling system. Cloudflare's verification
service may process network and device information in accordance with its
privacy notice. Do not portray reactions as verified customer reviews.

When publishing another article, insert its slug into the D1 articles table
before allowing voting for it. All language versions use one shared slug and
therefore share the same totals.
