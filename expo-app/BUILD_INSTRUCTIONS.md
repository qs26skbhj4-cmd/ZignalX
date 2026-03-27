# ZignalX React Native App — Build & Submit Guide

## Overview
This is the React Native + Expo version of ZignalX. It connects to the live backend
at `https://zignalx-1-mernaattalla90.replit.app`.

---

## Prerequisites (Mac required for iOS)

| Requirement | How to get it |
|---|---|
| Node.js 18+ | https://nodejs.org |
| Expo CLI | `npm install -g expo-cli` |
| EAS CLI | `npm install -g eas-cli` |
| Apple Developer Account | $99/yr at developer.apple.com |
| Xcode 15+ | Mac App Store (Mac only) |

---

## Step 1 — Get the project on your Mac

Download this `expo-app/` folder to your Mac (via GitHub or ZIP), then:

```bash
cd expo-app
npm install
```

---

## Step 2 — Test on your phone instantly (no build needed)

1. Install **Expo Go** on your iPhone from the App Store
2. Run in Terminal:
   ```bash
   npx expo start
   ```
3. Scan the QR code with your iPhone camera
4. The app opens instantly in Expo Go!

---

## Step 3 — Build for App Store (requires EAS account)

### 3a. Sign up for EAS (free)
```bash
eas login
eas build:configure
```

### 3b. Build for iOS App Store
```bash
eas build --platform ios --profile production
```
EAS builds in the cloud — no Mac/Xcode required for this step!
The build takes ~15–20 minutes.

### 3c. Download the `.ipa` file
After the build completes, download the `.ipa` from the EAS dashboard.

---

## Step 4 — Submit to App Store Connect

```bash
eas submit --platform ios --profile production
```

Or manually upload the `.ipa` using **Transporter** (free Mac App Store app).

---

## Step 5 — Complete App Store Connect listing

1. Go to https://appstoreconnect.apple.com
2. Fill in: Description, Keywords, Screenshots, Privacy Policy URL
3. Category: **Finance**
4. Submit for Review (1–3 business days)

---

## App Structure

```
expo-app/
├── App.tsx                    ← Entry point, auth routing
├── src/
│   ├── api/client.ts          ← Fetch wrapper with session cookie handling
│   ├── theme.ts               ← Colors & spacing
│   ├── navigation/
│   │   └── MainNavigator.tsx  ← Bottom tab navigation
│   └── screens/
│       ├── AuthScreen.tsx     ← Login & Register
│       ├── DashboardScreen.tsx ← AI suggestions & stats
│       ├── PortfolioScreen.tsx ← Holdings & values
│       ├── CommunityScreen.tsx ← Governance voting
│       └── ProfileScreen.tsx  ← User profile & settings
├── assets/                    ← App icons & splash screen
├── app.json                   ← Expo configuration
└── eas.json                   ← EAS Build configuration
```

---

## Updating the app

To push updates without a new App Store submission, just redeploy your Replit backend.
The app connects live to the server, so most changes appear instantly.

For native code changes (new packages, icon changes), run a new EAS build.
