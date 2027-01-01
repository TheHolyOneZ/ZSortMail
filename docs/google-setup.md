# Connecting Gmail

Google only lets an app read your Gmail through a "client" that the app's owner registers with them. We don't have one that Google has reviewed yet, so you make your own. Ten minutes, free, and the two values you get stay on your computer. ZSortMail also walks you through this the first time you press Link a Gmail account.

1. Make a project: https://console.cloud.google.com/projectcreate (name it anything, ZSortMail is fine)
2. Switch on the Gmail API: https://console.cloud.google.com/apis/library/gmail.googleapis.com
3. Set up the consent screen at https://console.cloud.google.com/auth/overview. Choose External, and use your own address wherever it asks for an email.
4. Add yourself as a test user at https://console.cloud.google.com/auth/audience, and any other Gmail address you want in ZSortMail. Skip this and Google says "access_denied".
5. Add the scopes at https://console.cloud.google.com/auth/scopes: openid, email, profile and https://www.googleapis.com/auth/gmail.modify. An orange "not yet verified" triangle and "Your app requires verification" are normal for your own project, there is nothing to submit.
6. Create a client at https://console.cloud.google.com/auth/clients. Pick "Desktop app" as the type, anything else breaks later.
7. Paste the Client ID and secret into ZSortMail. Pasting the JSON file Google lets you download fills in both.

When your browser opens Google it will say the app isn't verified. That's normal, it's your own: Advanced, then Go to ZSortMail. Leave the Gmail box ticked on the permissions screen, because Google lets you untick it and then nothing syncs.

While the project is in Testing, Google ends the sign-in after 7 days (Google's own OAuth documentation says so for every External project in Testing that asks for more than name, email and profile) and ZSortMail shows a Link again button. To stop that, open https://console.cloud.google.com/auth/audience, press Publish app and confirm. The status changes to In production and the sign-in screen still says the app isn't verified, which is fine for your own use. Then link the account once more so you have a fresh sign-in. If Publish app stays greyed out and points you to the Branding page, you can stay in Testing and press Link again once a week.

Publishing and verifying are two things. Verify branding on the Branding page checks that the home page belongs to you, so it fails with somebody else's website. Leave it alone, your own use does not need it.

You do all of this once. The client is saved for the whole app, so every Gmail address you add later in Settings, Accounts, Add another Gmail account uses it. While the project is in Testing, add the new address under Test users first, or Google says "Access blocked".

If it fails: "access_denied" means step 4, "redirect_uri_mismatch" means step 6.
