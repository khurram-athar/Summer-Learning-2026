# Hosting & Setup Guide — Summer Review Kickstart

This site is a set of plain HTML/CSS/JS files — no server, no database required to run it. This guide covers two things: putting it online for free so the kids can use it from their own devices, and (optionally) setting up cross-device daily reports so you can see everyone's scores in one place.

## 1. Free hosting options

### Option A: Netlify Drop (easiest, no account needed to start)

1. Go to https://app.netlify.com/drop in your browser.
2. Drag the whole project folder (the one containing `index.html`, `app.js`, `styles.css`, the `data` folder, etc.) onto the page.
3. Netlify gives you a live URL like `https://random-name-123.netlify.app` within seconds.
4. To keep the site permanently and get a stable URL, create a free Netlify account when prompted and claim the site.

### Option B: GitHub Pages (free, good if you're comfortable with GitHub)

1. Create a free GitHub account at https://github.com if you don't have one.
2. Create a new repository (e.g., `summer-review`), and upload all the project files to it (GitHub's web uploader works fine — no command line needed).
3. In the repository, go to Settings → Pages.
4. Under "Source," choose the `main` branch and `/ (root)` folder, then save.
5. GitHub gives you a URL like `https://yourusername.github.io/summer-review/` within a minute or two.

Either option works well; Netlify Drop is the fastest way to get a link today, GitHub Pages is a good fit if you might want to update files via GitHub later.

### Sharing the link with your kids

Once hosted, send each kid the same URL, then have them navigate from the home page to their grade. Bookmark it on their device for quick daily access. No app installs or logins are required.

## 2. Cross-device daily reports (optional but recommended)

By default, each kid's quiz scores save only in their own browser's local storage. If everyone uses a different device, the Parent Daily Report page can only see scores from whatever device/browser it's opened on — it won't automatically combine results from your child's phone, a sibling's tablet, etc.

To fix this, the site has an optional cloud sync feature using Firebase (a free Google service). When configured, every quiz result is saved both locally and to a shared cloud database, so the parent dashboard can pull in results from every device.

This is optional — the site works fine without it, just on a single-device basis. If you skip this section, each kid should ideally use the same device/browser consistently so their scores accumulate in one place, and you check the report on that same device.

### Step-by-step Firebase setup (~10 minutes, free)

1. Go to https://console.firebase.google.com and sign in with a Google account.
2. Click "Add project," give it any name (e.g., "summer-review"), and finish the creation wizard. You can decline Google Analytics if asked — it's not needed.
3. Once the project is created, click the **Web** icon (`</>`) on the project overview page to register a web app. Give it any nickname and click "Register app." You don't need Firebase Hosting for this step.
4. Firebase will show you a code snippet containing a `firebaseConfig` object with values like `apiKey`, `authDomain`, `projectId`, etc. Copy these values.
5. Open the `firebase-config.js` file from this project and replace the placeholder values with the ones Firebase gave you, for example:
   ```js
   window.firebaseConfig = {
     apiKey: "AIzaSy...",
     authDomain: "summer-review-12345.firebaseapp.com",
     projectId: "summer-review-12345",
     storageBucket: "summer-review-12345.appspot.com",
     messagingSenderId: "123456789012",
     appId: "1:123456789012:web:abc123",
   };
   ```
6. In the Firebase console, go to **Build → Firestore Database** and click "Create database." Choose **Start in test mode** (this keeps setup simple) and pick any location close to you.
7. Re-upload/re-deploy the updated `firebase-config.js` to your hosting (Netlify or GitHub Pages) so the live site picks up the change.
8. Open the site on a couple of different devices, have each kid enter their name and complete a quiz, then open the Parent Daily Report page — you should now see results from every device combined.

### A note on security

"Test mode" in Firestore means the database is open to anyone with your config values for about 30 days, after which Firebase will lock it unless you update the rules. Since this is a private family tool with no sensitive personal data beyond first names and quiz scores, test mode (or a permanently open rule) is a reasonable tradeoff for simplicity. If you'd like to tighten this later, Firebase's documentation on Firestore security rules explains how to restrict access (e.g., by requiring sign-in), but that adds complexity this guide intentionally avoids.

### If you skip Firebase

The site still works perfectly well — `firebase-config.js` ships with placeholder values, and the app automatically detects this and falls back to local-only mode with no errors. In that case, just make sure each kid sticks to the same device/browser for the whole two weeks, and check the Parent Daily Report from that same device.

## 3. Quick checklist

- [ ] Upload the project folder to Netlify Drop or GitHub Pages.
- [ ] Share the live URL with each kid; have them bookmark their grade page.
- [ ] (Optional) Set up Firebase per Section 2 if kids will use different devices and you want one combined report.
- [ ] Open the Parent Daily Report page yourself periodically (or daily) to check progress.
