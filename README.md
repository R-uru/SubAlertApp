# SubAlert — Subscription & Free Trial Alert App

> **UGGA BUGGA! READ THIS FIRST!**
> Want app on Android phone RIGHT NOW? No touch code. No cry.
> - **Option 1 (Top of file list):** Click **`01-SubAlertApp.apk`** right at top of this GitHub page -> click **Download** -> tap file on Android phone -> tap **Install**. Done!
> - **Option 2 (Releases Tab):** Click **[Releases](https://github.com/R-uru/SubAlertApp/releases)** on right side -> click **`SubAlertApp.apk`** -> tap **Install** on Android phone. Done!

---

## What This App Do?

You forget free trial. Company steal your shiny coins. Bad!

**SubAlert** stop coin stealing:
- **Add** free trial or paid subscription (Netflix, Canva, Spotify, etc.)
- **See Alert Badge** (Red = Today/Overdue, Orange = 1-3 days, Yellow = Upcoming, Green = Safe)
- **Bottom Navigation Bar** with 3 clean tabs:
  - **Home:** See total items, urgent alerts, monthly spend, yearly spend
  - **Services:** Search, Filter (`All`, `Urgent`, `Free Trials`, `Subscriptions`), and Sort (`Soonest Date`, `Highest Cost`, `Lowest Cost`, `Name A-Z`)
  - **Settings:** Change alert days (`3 / 7 / 14 days`), default sort, default plan type, load 5 sample records, or clear all data
- **Edit** or **Delete** (app ask "You sure?" before smash record)
- **Save Forever:** Close app, open app again -> data still there (uses `AsyncStorage` + JSON)

---

## Caveman Guide: Put App on Android Phone (Easy Way)

1. Download **`01-SubAlertApp.apk`** (first file in this repo) OR go to **[Releases](https://github.com/R-uru/SubAlertApp/releases)** and download **`SubAlertApp.apk`**.
2. Open file on Android phone.
3. Phone say *"Install unknown apps?"* -> Tap **Allow**.
4. Tap **Install** -> Tap **Open**.
5. Boom. App work. No computer needed.

---

## Caveman Guide: Install Code on Other Computer

Want to open code, edit code, or build app on another computer? Do exact steps in order. No skip!

### Step 1: Get Magic Tools (One Time Only)
Install these 3 things on computer:
1. **Node.js (v22 or newer):** Go to [nodejs.org](https://nodejs.org) -> download -> click Next Next Next -> Finish.
2. **Android Studio:** Go to [developer.android.com/studio](https://developer.android.com/studio) -> download -> install -> open it -> let it download Android SDK + make 1 Android Emulator (virtual phone).
3. **Git:** Go to [git-scm.com](https://git-scm.com) -> download -> install.

### Step 2: Download This Project to Computer
Open Command Prompt (`cmd`) or Terminal. Type this:
```bash
git clone https://github.com/R-uru/SubAlertApp.git
cd SubAlertApp
```

### Step 3: Download All App Parts
Inside `SubAlertApp` folder, type:
```bash
npm install
```
Wait until computer stop printing words.

---

## Caveman Guide: Run App on Emulator or USB Phone

1. Turn on Android Emulator in Android Studio (OR plug Android phone with USB Debugging ON).
2. Open **Terminal 1** inside `SubAlertApp` folder and start Metro brain:
   ```bash
   npx react-native start
   ```
3. Open **Terminal 2** inside `SubAlertApp` folder.
   - **On Windows (Command Prompt `cmd`):** First tell Windows where Java 21 live (Android Studio already has it!):
     ```cmd
     set JAVA_HOME=C:\Program Files\Android\Android Studio\jbr
     npx react-native run-android
     ```
   - **On Windows (PowerShell):**
     ```powershell
     $env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
     npx react-native run-android
     ```
   - **On Mac / Linux:**
     ```bash
     npx react-native run-android
     ```
4. Wait 1-2 minutes first time. App pop up on phone screen!

---

## Caveman Guide: Build Your Own `.apk` File

Want to make fresh standalone `.apk` file to send to friends?

1. Go into `android` folder:
   ```bash
   cd android
   ```
2. Run Gradle builder:
   - **Windows (`cmd`):**
     ```cmd
     set JAVA_HOME=C:\Program Files\Android\Android Studio\jbr
     gradlew.bat assembleRelease
     ```
   - **Windows (PowerShell):**
     ```powershell
     $env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
     .\gradlew.bat assembleRelease
     ```
   - **Mac / Linux:**
     ```bash
     ./gradlew assembleRelease
     ```
3. Wait until screen say **`BUILD SUCCESSFUL`**.
4. Grab your shiny new APK here:
   ```text
   android/app/build/outputs/apk/release/app-release.apk
   ```
   Copy that file to any Android phone and install!

---

## Check Code Health (Optional)

Run linter and unit tests inside `SubAlertApp`:
```bash
npm run lint
npm test
```

---

## Where Things Live (Folder Map)

```text
SubAlertApp/
├── 01-SubAlertApp.apk                   # Ready-to-install Android APK (very first file!)
├── App.jsx                              # Main app brain, tabs, CRUD handlers, AsyncStorage load
├── index.js                             # Entry point
├── package.json                         # Libraries & commands
├── assets/
│   └── app-icon.png                     # Custom SubAlert app icon (1024x1024)
├── __tests__/
│   └── subAlert.test.js                 # 12 unit tests (validation, alerts, storage, sort/filter)
└── src/
    ├── storage/
    │   └── subscriptionStorage.js       # AsyncStorage save/load for records & settings (JSON)
    ├── utils/
    │   ├── validation.js                # Checks empty name, bad cost, fake calendar dates
    │   └── dateAlerts.js                # Days-left alert badges, PHP currency, sort & filter
    └── components/
        ├── BottomNavBar.jsx             # 3-tab bottom bar (Home, Services, Settings)
        ├── HomeDashboard.jsx            # Dashboard stats + urgent alerts
        ├── ServicesListPanel.jsx        # Search, Filter, Sort + FlatList of services
        ├── SettingsPanel.jsx            # Alert window, default sort, default plan, sample data
        ├── SummaryBanner.jsx            # Tracked, Alerts, Est./Mo KPI cards
        ├── FeedbackBanner.jsx           # Success / Error / Info banner
        ├── SubscriptionForm.jsx         # Add & Edit form with quick date buttons
        └── SubscriptionCard.jsx         # Service card with Edit & Delete buttons
```

---

## 5 Sample Records for Testing / Demo

*(Tip: You can also open the **Settings** tab inside the app and tap **Load 5 Sample Records**!)*

| # | Service Name | Plan Type | Cost (PHP) | Cycle | Date | Notes |
|---|---|---|---|---|---|---|
| 1 | Canva Pro | Free Trial | `0` | Trial | Today | Cancel before 5 PM |
| 2 | Adobe Creative Cloud | Free Trial | `0` | Trial | +3 Days | Export project files first |
| 3 | Netflix Standard | Subscription | `549` | Monthly | +7 Days | Shared family account |
| 4 | Spotify Individual | Subscription | `149` | Monthly | +14 Days | Billed via GCash |
| 5 | Microsoft 365 Personal | Subscription | `3499` | Yearly | +30 Days | Annual cloud backup |
