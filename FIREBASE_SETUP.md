# Activation Gate — Firebase Setup

This app now has an "activation gate": the first time someone opens the
app on a device, they must enter their **email + a unique access code**
you give them. Once accepted, that code is **locked to that one device**
— it cannot be entered again on a second phone/computer. After the
first successful activation, the app works fully offline again (the
activation check is skipped on that device from then on).

You need a free Firebase project for this to work. Takes about 5 minutes.

## 1. Create a Firebase project

1. Go to https://console.firebase.google.com and sign in with any Google account.
2. Click **Add project**, give it any name (e.g. "elds-app"), finish the wizard.
   (You can disable Google Analytics for this project — not needed.)

## 2. Register a web app

1. On the project's home page, click the **`</>`** (web) icon.
2. Give it a nickname (e.g. "ELDS Web"), click **Register app**.
3. Firebase will show you a code block with a `firebaseConfig` object —
   copy those values into `js/firebase-config.js` in this project,
   replacing the placeholder `"YOUR_..."` values.

## 3. Create the Firestore database

1. In the left sidebar, click **Firestore Database** → **Create database**.
2. Choose **Start in production mode**, pick any region, click **Enable**.

## 4. Set the security rules

Go to the **Rules** tab of Firestore and replace everything with this,
then click **Publish**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /accessCodes/{code} {
      // Anyone who already knows the exact code string can read that
      // one document (needed so the app can check it) — but nobody can
      // list/browse all codes, since Firestore rules never allow
      // listing unless a rule explicitly grants it.
      allow get: if true;
      allow list: if false;

      // The app is only allowed to fill in the "deviceId" and
      // "activatedAt" fields the first time a code is used — it can
      // never change "email" or "active", and it can never overwrite
      // an existing deviceId with a different one.
      allow update: if
        request.resource.data.email == resource.data.email &&
        request.resource.data.active == resource.data.active &&
        (resource.data.deviceId == null || resource.data.deviceId == "") &&
        request.resource.data.diff(resource.data).affectedKeys()
          .hasOnly(["deviceId", "activatedAt"]);

      // Codes are only ever created by you, from the Firebase console
      // (see step 5) — never from the app itself.
      allow create: if false;
      allow delete: if false;
    }
  }
}
```

## 5. Add an access code for each user

1. Still in Firestore, click **Start collection**, name it exactly `accessCodes`.
2. For each person you want to give access to, add one document:
   - **Document ID**: the unique code you'll give them, e.g. `ELDS-A3F9-1287`
     (make these up yourself — any format you like, just keep them unique)
   - Fields to add:
     | Field    | Type    | Value                                  |
     |----------|---------|-----------------------------------------|
     | email    | string  | their Gmail / email address             |
     | deviceId | string  | leave empty ("")                        |
     | active   | boolean | true                                    |
3. Send that person their code (e.g. via WhatsApp) along with the email
   address it's registered to. They enter both on first launch.

## Managing codes later

- **Revoke someone's access**: open their document in Firestore, set
  `active` to `false`.
- **Let someone re-activate on a new device** (e.g. they got a new
  phone): open their document, clear the `deviceId` field back to `""`.
- **See who has activated**: any document with a non-empty `deviceId`
  has been used.

## Notes

- The activation check needs internet the *first* time only. After
  that, the app works fully offline on that device, same as before.
- This does not replace the existing teacher username/password login —
  it's an extra, one-time step that runs before it.
