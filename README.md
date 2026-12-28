# Kinfolk

Kinfolk is a private family-tree website and installable mobile web app. It includes a fictional sample family to explore before creating an account.

## Run locally

Install Node.js 24.15 or later, open a terminal in this folder, and start the server:

    node --env-file-if-exists=.env server.mjs

Open [Kinfolk on localhost](http://localhost:3000). The server creates its database under the folder configured by DATA_DIR. Local development supports immediate registration and sign-in when email credentials are absent.

## Use your family tree

1. Create an account, then create a family tree.
2. Add the first member and open their card to add a child. You can also add a member from the page header and choose their parents.
3. Select a card to edit the profile, upload photos, or view related members. Changing a parent moves the branch. The second parent appears on the profile. A root pair that shares children can appear side by side.
4. Each newly opened tree starts with branches collapsed. Expand individual branches or use Expand all. Search can reveal someone in a collapsed branch.
5. Use the tree picker to switch between trees. The three-dot menu on the tree panel lets you rename or delete the current tree.

The default free limits are 25 members across an account and 10 photos per member. Premium removes both count limits. The browser prepares JPEG uploads with a longest side of up to 1,800 pixels. The server rejects uploads over 5 MB per photo. If a Premium subscription ends, existing records stay accessible and new additions are subject to the free limits.

## Install on a phone

Once the site is hosted over HTTPS, open it on a phone. In Safari on iPhone, choose Share and Add to Home Screen. In Chrome on Android, choose Install app or Add to Home screen. Kinfolk opens in its own window. Your private family data and account actions require a connection.

## Configure production

1. Copy .env.example to .env on the deployment host. Set NODE_ENV to production and APP_ORIGIN to the public HTTPS origin, such as https://family.example.com. Put Kinfolk behind an HTTPS reverse proxy and keep port 3000 private. To rate-limit by client IP, set TRUSTED_PROXY_IP to the proxy’s direct connection address and configure the proxy to overwrite X-Real-IP with the actual client address. Add proxy-side limits for account endpoints and request sizes. The application also throttles attempts by email.
2. Use a persistent, access-controlled local disk for DATA_DIR. This build targets a single active Node instance with SQLite in WAL mode. Use the SQLite backup API or stop the service before taking file copies. Schedule backups, test restores, and monitor disk growth, request errors, and email and billing delivery failures.
3. Verify a sending domain in Resend. Set RESEND_API_KEY and MAIL_FROM. Production requires email configuration and HTTPS. Testing should cover verification, resend, and one-time password recovery links on the deployed domain. [Resend email API](https://resend.com/docs/api-reference/emails/send-email)
4. To offer Premium, create a recurring product price in Stripe and set STRIPE_SECRET_KEY and STRIPE_PRICE_ID. Enable the customer portal. Register https://your-domain/api/stripe-webhook for customer.subscription.created, customer.subscription.updated, customer.subscription.deleted, customer.subscription.paused, and customer.subscription.resumed, and set STRIPE_WEBHOOK_SECRET. Set the price and currency in Stripe. Test checkout, portal, cancellation, and entitlement updates in Stripe test mode before using live keys. [Stripe Checkout subscriptions](https://docs.stripe.com/billing/subscriptions/build-subscriptions) and [Stripe webhook endpoints](https://docs.stripe.com/events/manage-webhook-endpoints)
5. A family archive can contain personal addresses and photos. Use encrypted storage and backups, restrict access to the deployment and backups, and establish privacy, retention, and support policies before accepting real user data.

Keep .env and the database outside source control and public asset directories. /api/health provides a lightweight HTTP health check. The public directory is the only directory served as static files.

## Release scope

This package contains the website and progressive web app source. App-store packages, public hosting, live email and payment credentials, and verification against a production domain are outside this build. Use a fresh database for deployment. The built-in sample profiles and generated portraits are fictional.
