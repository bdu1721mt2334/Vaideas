# Hostinger deployment

## Managed Node.js web app

1. Run npm.cmd run hostinger on your computer after the final local test. Use the new release/Vaideas-Hostinger-Upload.zip. If you have made no edits, the accompanying upload ZIP is already built.
2. In hPanel choose Websites → Add website → Web app, then upload your files. Use a temporary domain first to avoid changing the existing live site during testing.
3. Review the deployment settings for this prebuilt upload.

| Setting | Value |
| --- | --- |
| Framework | Other |
| Node.js | 24.x |
| Package manager | npm |
| Root directory | The ZIP root containing package.json and server.js |
| Build command | None. The frontend is already built. |
| Entry file | server.js |
| Start command, if requested | npm start |
| Output directory | Leave empty for the Node server. It serves frontend/dist itself. |

4. Enter the server environment variables in hPanel. Copy the **values** from backend/.env after local authorization. Keep the secrets private. Do not upload a filled .env in the public website files.

   - Set MAIL_MODE to test.
   - Copy GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN, GMAIL_SENDER and CONTACT_TO.
   - Set TEST_INBOX to an inbox you control, or omit it to use the sender.
   - Set SITE_ORIGIN to the exact temporary website origin, such as https://example.com with your actual hostname. Omit trailing slashes, paths and query strings.
   - Leave PORT under Hostinger's control.
   - The default counter location is .vaideas-daily in the server account's home folder. If needed set CONTACT_QUOTA_DIR to an absolute, persistent, writable private directory outside public_html and the release folder. Do not use a Windows path on Hostinger.

5. Deploy. Load /api/health and check for {"ok":true}. Submit a sample brief and confirm both test messages. If the host cannot write the daily counters, the form blocks mail and logs a storage error. Verify that markers persist through a restart or redeployment before relying on the limit.
6. When ready to launch, set SITE_ORIGIN to the final canonical HTTPS origin. Redirect other hostnames to that address. Set MAIL_MODE to live and delete TEST_INBOX. Save and redeploy. Check one enquiry with an address you own. The studio will receive that live enquiry.

## If using a Hostinger VPS instead

Extract the upload ZIP into a private application directory. Install Node.js 24.x, then run npm ci --omit=dev there. Set the same environment variables in the process manager. Use npm start, and configure a persistent service and an HTTPS reverse proxy to the Node port. Choose a writable private counter directory outside the release directory. For a local VPS check, curl http://127.0.0.1:3000/api/health if PORT is 3000.

## Limits and privacy

This version targets a single Node host. Multiple processes need a shared persistent directory with exclusive file creation. If the host discards the directory or you change the OAuth client secret, the current counts can reset. Isolated replicas do not share counts. The form limits the entered email, not the identity of the visitor. The server also limits bursts per connection IP and per process. A reverse proxy can cause visitors to share an IP. Apply edge-level controls as needed.

Never publish the entire source tree through a static file manager. The application needs a Node process for email. Keep the old site available until the new deployment passes your checks.

[Hostinger deployment guide](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/) · [Hostinger environment variables](https://www.hostinger.com/support/how-to-add-environment-variables-during-node-js-application-deployment/)
