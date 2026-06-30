/* Cloud sync configuration (OPTIONAL).
   Without this filled in, the site still works perfectly on a single device/browser
   (scores save to localStorage), but a parent dashboard on a DIFFERENT device
   won't see a kid's results from THEIR device.

   To let kids use their own phone/tablet/laptop and have you see all their scores
   on your own device, create a free Firebase project and paste your config below.
   See HOSTING_GUIDE.md, section "Cross-device daily reports", for step-by-step instructions.

   Until you fill this in, leave it exactly as-is — the site detects the placeholder
   and automatically falls back to local-only mode. */
window.firebaseConfig = {
  apiKey: "AIzaSyCoS1Q5GDSdLE4IAI-1AOExa3HJaMBPLzY",
  authDomain: "summer-review-2026.firebaseapp.com",
  projectId: "summer-review-2026",
  storageBucket: "summer-review-2026.firebasestorage.app",
  messagingSenderId: "259878643151",
  appId: "1:259878643151:web:8b4c94bac012e83f3f1eba",
  measurementId: "G-D0NEEJSTS7",
};
