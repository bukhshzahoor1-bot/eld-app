/* ============================================================
   FIREBASE CONFIG — fill this in with YOUR Firebase project's
   own keys before this feature will work.

   How to get these values:
   1. Go to https://console.firebase.google.com and create a
      free project (takes ~1 minute, no credit card needed).
   2. In the project, click the "</>" (web app) icon to register
      a web app. Firebase will show you an object exactly like
      the one below — copy those values in here.
   3. In the left sidebar, open "Firestore Database" and click
      "Create database" (start in production mode).
   4. Go to the "Rules" tab of Firestore and paste the rules from
      FIREBASE_SETUP.md (in this folder), then click "Publish".
   5. Still in Firestore, create a collection named "accessCodes".
      For each user you want to give access to, add one document:
        - Document ID:  the unique code you give that person
                         (e.g. ELDS-A3F9-1287)
        - Fields:
            email      (string)  -> that person's Gmail address
            deviceId   (string)  -> leave EMPTY at first
            active     (boolean) -> true
      The app fills in "deviceId" automatically the first time
      that code is activated, and blocks it from being used again
      on a different device/browser after that.

   Until you fill in real values below, the activation screen will
   show a clear "not configured yet" message instead of failing
   silently.
   ============================================================ */

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDlw49nX85DtNKPnvjZpJ_a1G_qADEpst4",
  authDomain: "pectaaexamspaper.firebaseapp.com",
  projectId: "pectaaexamspaper",
  storageBucket: "pectaaexamspaper.firebasestorage.app",
  messagingSenderId: "785885436663",
  appId: "1:785885436663:web:37f7f5cadf6172d76551f2"
};
