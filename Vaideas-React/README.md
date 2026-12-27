# Vaideas Works for Hostinger

The frontend folder contains React, Vite, styling and artwork. The backend folder contains the Node.js contact server, Gmail integration, email logo, tests and private configuration. One Node.js app serves both on the same domain. No database is required.

## 1. Open the project on Windows

Extract the source ZIP. In VS Code open the main Vaideas-Hostinger folder containing both frontend and backend. Use Node.js 24.x and run the commands from that main folder.

```powershell
npm.cmd ci
npm.cmd test
```

You can already preview the site with npm.cmd run dev. The contact form needs the next step to send email.

## 2. Connect Gmail locally

Read [the Google setup guide](backend/GMAIL-SETUP.md). Edit **backend/.env** in VS Code. If you cloned the code through Git, create backend/.env from backend/.env.example first. Never commit a filled .env file.

| Variable | What to enter |
| --- | --- |
| MAIL_MODE | Keep test during development. Switch to live only when ready to send mail to actual visitors. |
| GMAIL_SENDER | Full Gmail or Workspace address you will authorize |
| CONTACT_TO | Studio inbox. The default is reachus@vaideasworks.com. |
| TEST_INBOX | Optional address you control during testing. If empty, both test messages go to GMAIL_SENDER. Remove this setting for live mode. |
| GOOGLE_CLIENT_ID | Web application client ID from Google Auth Platform |
| GOOGLE_CLIENT_SECRET | The matching OAuth client secret |
| GOOGLE_REFRESH_TOKEN | Leave blank for the local authorization command to fill |
| SITE_ORIGIN | Blank locally. On the host use the exact HTTPS origin with no final slash. |
| CONTACT_QUOTA_DIR | Optional private directory for daily counters. Use a persistent, writable path on the server. |
| PORT | Leave commented out. The local default is 3000 and the host can supply a port. |

```powershell
npm.cmd run authorize
npm.cmd run check
npm.cmd run dev
```

Open the URL printed by Vite, normally http://localhost:5173. The local API runs on port 3000. Stop both with Ctrl+C. Restart after editing backend/.env. The check command validates settings and folder access. It does not send messages or verify the Google token with Gmail.

## 3. Test the contact form

Use sample details and a visitor address you own. Submit once and check both the studio enquiry and logo confirmation in your test inbox. Check Spam and Sent as well. A click should lock the button, then success should clear the form. Submit a total of three times using that visitor address. A fourth attempt should show the daily limit toast and send no emails. The day resets at midnight IST. Testing and live delivery have separate allowances.

To check the production build locally, stop the dev server first and run the following.

```powershell
npm.cmd run build
npm.cmd start
```

Open http://localhost:3000 and http://localhost:3000/api/health. The health check confirms the server is running. Verify email separately.

## 4. Upload after testing

Run the following whenever you change the source and are ready to deploy.

```powershell
npm.cmd run hostinger
```

This builds the latest frontend and creates **release/Vaideas-Hostinger-Upload.zip** with the compiled site, Node.js server and production dependency lock. It excludes backend/.env, local test data, scripts, tests and node_modules. Upload that file through Hostinger's Node.js web app flow. Follow [HOSTINGER.md](HOSTINGER.md) before switching the domain.

The source version and upload version serve different purposes. Keep this source project for future edits. See [frontend/README.md](frontend/README.md) for the component and asset locations.
