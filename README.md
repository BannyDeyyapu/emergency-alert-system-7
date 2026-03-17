# Emergency Alert System

A responsive, real-time emergency alert priority system built with HTML, CSS, Vanilla JS (Vite), and Firebase Firestore. It features a premium, modern design interface aiming for rapid interaction.

## Features

- **Guest/Staff UI**: Clean, single-tap form to trigger emergency alerts.
- **Rule-based AI Logic**: Automatically classifies emergencies into `high`, `medium`, or `low` priority based on type and description context.
- **Admin Dashboard**: Real-time staff view of incoming alerts with status tracking (Pending -> In Progress -> Resolved).

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Firebase

The system uses Firebase Firestore for real-time data sync. You must provide your own Firebase configuration:

1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Create a new Web App project.
3. Enable **Firestore Database**.
4. Set up Firestore rules to allow read/write (for testing purposes):
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if true;
       }
     }
   }
   ```
5. Get your Firebase config object and paste it into `src/firebaseData.js`:
   ```javascript
   export const firebaseConfig = {
     apiKey: "YOUR_API_KEY",
     authDomain: "YOUR_AUTH_DOMAIN",
     projectId: "YOUR_PROJECT_ID",
     // ...
   };
   ```

### 3. Run Locally
```bash
npm run dev
```
Navigate to `http://localhost:5173/` in your browser.

## Deployment

The project is optimized for modern hosting platforms like Vercel or Netlify.

### Vercel / Netlify
1. Push this repository to GitHub.
2. Import the repository in Vercel or Netlify.
3. Set the build command to `npm run build`.
4. Set the output directory to `dist`.
5. Deploy!

*(Make sure your Firebase keys in `src/firebaseData.js` are updated before building for production if not using environment variables).*
