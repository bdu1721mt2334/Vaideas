# Connect Vaideas Works to Gmail

The React form posts to /api/contact on the same site. Node.js uses Nodemailer to format the messages and the Google Gmail API to send them. Visitors do not sign in. There is no database. Enquiries and confirmations can remain in the sender’s Gmail Sent folder and the receiving inboxes.

## 1. Choose the two addresses

- **GMAIL_SENDER** is the Gmail or Google Workspace account that will send both emails. Use a studio-controlled account for launch. Its owner must approve the Google connection once.
- **CONTACT_TO** is the inbox that receives enquiries and replies from visitors. The default is reachus@vaideasworks.com. Change it to the studio’s main Gmail address if different. It can be hosted by any email provider.
- They can be the same address. If the company address is hosted outside Google, use a separate Google account as GMAIL_SENDER.
- Keep **MAIL_MODE=test** and set **TEST_INBOX** to your own email while testing. Both messages will be redirected there. Use sample visitor details and do not reply to the test messages, since Reply-To still points to the entered visitor and studio addresses.

## 2. Create a Google OAuth client

1. In [Google Cloud Console](https://console.cloud.google.com/), create or select the studio’s project. Enable the [Gmail API](https://console.cloud.google.com/apis/library/gmail.googleapis.com).
2. Open Google Auth Platform. Complete Branding with the application name Vaideas Works, a support address and developer contact.
3. Choose Internal for a qualifying Workspace organization when only its accounts will connect. Otherwise choose External. In Testing, add the sending Google account under Audience → Test users.
4. In Data Access add the send-only scope https://www.googleapis.com/auth/gmail.send. This application does not need permission to read the inbox.
5. Under Clients create an OAuth client of type **Web application**. Add this exact **Authorized redirect URI** and save it.

   ```text
   http://127.0.0.1:53682/oauth2callback
   ```

6. Keep the client ID and secret private. No Google password, service account key or SMTP app password is needed.

**Before launch** Google’s External Testing status normally gives this Gmail scope a refresh token lasting seven days. For continued access, use an eligible Internal setup or switch to Production, meet any applicable Google verification requirements, then authorize again and update the deployed token. If the account owner revokes access, repeat authorization.

## 3. Authorize locally

Fill in backend/.env as shown in the [project guide](../README.md). From the main folder run npm.cmd ci and then npm.cmd run authorize. Open the printed URL on this computer within five minutes. Authorize the account named in GMAIL_SENDER. The helper writes the refresh token to backend/.env and exits without displaying it. Run npm.cmd run check and restart the server. Keep the redirect URI on 127.0.0.1 even when moving to Hostinger since the authorization step runs on your own computer.

If you change the sender, generate a fresh token by authorizing that account. Update the sender, credentials and token in hPanel and redeploy. Never share the authorization link, client secret or refresh token in a chat or public repository.

## 4. Understand delivery

The studio receives the name, visitor email, mobile number when supplied and brief. Reply targets the visitor. The visitor receives the Vaideas logo and a confirmation that the team will follow up. Reply targets CONTACT_TO. Use sample details while testing. Google accepting an email does not guarantee inbox placement.

Three enquiries are allowed per submitted email each day, resetting at midnight India time. Gmail dots, plus tags and googlemail.com aliases share a count. A definite rejection releases its slot. An uncertain timeout may consume a slot to prevent duplicate sends. If the studio notification succeeds but the confirmation fails, the form clears and warns the visitor. There is no automatic retry queue.

The daily marker files contain opaque identifiers, not the email, project brief or phone number. The server removes old markers on subsequent use. Gmail itself retains sent messages according to the account settings.

[Google Gmail API](https://developers.google.com/workspace/gmail/api/guides/sending) · [Google OAuth flow](https://developers.google.com/identity/protocols/oauth2/web-server) · [Token expiration](https://developers.google.com/identity/protocols/oauth2#expiration)
