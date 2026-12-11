# Publishing Mastercommerce

## 1. Backend (do first)
In the Vercel project `mastercommerce-backend`, add to `ALLOWED_ORIGIN` (comma separated), then redeploy:

    https://localhost,capacitor://localhost

Without this, AI chat fails inside the app.

## 2. Test on Android
1. Upload these files to GitHub (including the `.github` folder).
2. Actions > Build Android app > Run workflow.
3. Download `mastercommerce-android` and install `app-debug.apk` on a phone.

## 3. Signed build for Google Play and Huawei
Create a key once, on a computer with Java:

    keytool -genkeypair -v -keystore release.jks -alias mastercommerce -keyalg RSA -keysize 2048 -validity 10000

Use one password for store and key. Add GitHub secrets `KEYSTORE_BASE64` (the file as base64) and `KEYSTORE_PASSWORD`. Back up the key and never commit it. Run the workflow again.
- Google Play: upload the `.aab`. Account costs US$25 once. New personal accounts must run a closed test (12 testers, 14 days) before going public.
- Huawei AppGallery: upload the release `.apk`. Developer account is free.

## 4. Apple (needs a Mac with Xcode, or a cloud builder such as Codemagic)
Apple Developer Program costs US$99 a year.

    npm install
    node copy-web.js
    npx cap add ios
    npx @capacitor/assets generate --ios
    npx cap sync ios
    npx cap open ios

In Xcode: choose your team, add camera and photo library usage descriptions to Info.plist, then Product > Archive.

## Before submitting
- Add in-app account deletion (required by Apple and Google; not in the code yet).
- Any paid subscription must follow each store's in-app purchase rules.
- Apple can reject apps that feel like a wrapped website.
- Prepare screenshots, a description, the privacy policy link and a test login for reviewers.
