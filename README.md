# OYO Technologies — GitHub Pages + Firebase

This is a standalone export of the OYO storefront, with five interactive sample PWAs, Jason’s RV Concierge demo, consultation/inquiry forms, and an owner-only studio. It uses static hosting plus Firebase, not the ChatGPT Sites backend.

## 1. Connect your existing Firebase project

1. Open https://console.firebase.google.com/ and select your existing OYO project.
2. Project settings (gear) → General → Your apps → select/register a Web app → SDK setup and configuration → Config.
3. The Firebase web configuration for own-your-options has already been inserted in `firebase-config.js`. Verify it matches the console. It is normal for Firebase Web config to be public, but NEVER commit a service account JSON, private key, password or payment secret.
4. Authentication → Sign-in method → Google → Enable, choose a support email and save.
5. Firestore Database → create a database if one does not exist, in production mode. Choose a location appropriate for your customers.
6. Firestore → Rules: publish the contents of `firestore.rules` if this is a dedicated OYO storefront project. If other apps share the project, carefully merge only the OYO-specific functions/match blocks into your existing rules, using a unique function name if necessary. Do not remove other apps' protections. Remove any overlapping broad allow-all rules; they defeat these restrictions.
7. Storage → Get started if necessary. Cloud Storage for Firebase requires a Blaze billing plan; review costs and set a billing budget/alerts. Copy/merge `storage.rules` into Storage Rules and publish. Do not grant public access. Package uploads are optional and limited to 20 MB; checkout and inquiries use Firestore even without Storage. If the authorized owner cannot download packages, configure the bucket's CORS for your exact GitHub Pages origin (see https://firebase.google.com/docs/storage/web/download-files).
8. Authentication → Settings → Authorized domains: add your actual GitHub Pages domain, normally `YOUR-USERNAME.github.io` (no https:// or repository path). If you use Cloudflare Pages or a custom domain, add its actual domain too.

Owner access is restricted in both the UI and database/storage rules to the verified Google identity **legacybuildersyyc@gmail.com**. No password is stored in the site. Public users can create length-limited requests but cannot read them; only published listing data is public. Uploaded files and unpublished products are private. For production abuse prevention, consider Firebase App Check and a server-side rate-limited request endpoint; public anonymous form submissions can otherwise be abused. Enable App Check for supported services only after testing.

## 2. Publish from GitHub

1. Create a GitHub repository, e.g. `oyo-technologies`.
2. Unzip the archive. Upload the **contents** at the repository root (index.html should be at root, not inside another folder). Include the JavaScript, icons, manifest, service worker and rules/config files. Commit and push to the `main` branch.
3. Repository Settings → Pages → Build and deployment → Deploy from a branch → main → / (root) → Save.
4. GitHub displays the public Pages URL, typically `https://YOUR-USERNAME.github.io/oyo-technologies/`. Open that actual URL via HTTPS.

## 3. Your owner studio

Open your actual site URL with `admin.html` appended, e.g. `https://YOUR-USERNAME.github.io/oyo-technologies/admin.html`. Sign in using Google with legacybuildersyyc@gmail.com. After successful sign-in, return to the main storefront; the gold **Admin Studio** link appears only in your authorized session. Bookmarked login page is publicly discoverable but no studio data is accessible without authorization.

- Requests: see inquiries and booking requests, mark status, and reply using your email app.
- Product studio: enter listing details and CAD price, add a PayPal or Square checkout link, optional HTTPS demo/image/video links, and upload an optional private package. Save as Draft or Published. Publishing requires a checkout URL. The public catalog reads published listings on page load; refresh any already-open customer page to see changes.
- Uploaded app packages remain private; this is manual fulfillment, not automatic delivery after payment. Confirm payment in PayPal/Square before sending a package. For automated delivery, add a verified server-side payment webhook and protected customer downloads.
- The six built-in demos use fictional data and illustrative sample prices. They are not automatically created as purchasable products; add your real paid product listings and checkout links in the studio. Jason’s demo quote does not submit to his business.
- Requests only arrive in Firebase after setup. The email link always opens the customer's configured mail app. No automatic email notification or calendar synchronization is included; requests are pending until confirmed by you.

## 4. Before announcing publicly

Test on a different browser/account: public demo and email, inquiry submission, consultation submission, wrong-account admin denial, owner login, draft not visible, publish a test listing, checkout URL, package upload/download. Check your Firebase console and rules. Test PWA install and refresh after updates. Never share customer's real information in GitHub. No prior live ChatGPT Site data is included or migrated in the ZIP.

This export uses external Firebase Web SDK modules and needs a network connection for live features. The public shell and built-in demos can be cached; private admin and transactions are not designed to work offline. Run a local HTTP server for previews, not file://. The Firebase web configuration is included; console services, rules and domain authorization must still be completed and tested.
