# CampusFind – University Lost & Found Mobile App

A React Native / Expo mobile application for university students (PUCIT) to report lost or found items, browse and filter campus reports, manage their own reports, and submit or review ownership claim requests in one place.

- **Student:** Subooh Fatima (`BSEF24M030`, Regular)
- **Batch / Program:** BSSE 2024
- **Repository:** `suboohfatima933-pixel/CampusFind-app`

---

## Technology Stack

- **Mobile Framework:** React Native `0.88.1` with Expo SDK 58 (`~58.1.1`)
- **Navigation:** Expo Router (`~58.0.34`, file-based routing in `src/app/`)
- **Language:** JavaScript / JSX (React `19.3.0`, React Hooks & Context API)
- **Backend & Auth:** Supabase (`@supabase/supabase-js` `^2.121.0`) — Auth + PostgreSQL with Row Level Security
- **Session Persistence:** `@react-native-async-storage/async-storage` (`2.2.0`)
- **Safe Area Handling:** `react-native-safe-area-context` (`~5.11.1`)

---

## Implemented Features

1. **Authentication & Session Management**
   - Sign up and log in using university email (`@pucit.edu.pk`) and password (minimum 6 characters on sign-up).
   - Email confirmation handling (prompts students to verify their inbox before logging in).
   - Persistent session via AsyncStorage with automatic redirect after splash screen.
   - Protected routes redirect unauthenticated users back to Login.
   - Log out clears the active session (with local sign-out fallback if expired) and resets navigation history.

2. **Post Lost or Found Reports**
   - Choose report type (`Lost` or `Found`), item name, description, category, campus location, and date (`DD/MM/YYYY`, no future dates).
   - Inline validation error messages and privacy reminder (avoid CNIC/phone numbers).
   - Saves directly to Supabase `public.reports` and keeps the form filled with an error message if submission fails.

3. **Browse, Search & Filter Reports**
   - Newest-first ordering on Home with `Lost`/`Found` and `Open`/`Returned` badges.
   - Case-insensitive search across item name, description, category, and location (with clear button).
   - Filter by type (`All`, `Lost`, `Found`), category, and campus location loaded from `src/data/options.json`.
   - Pull-to-refresh, loading spinner, error card with **Try Again**, and distinct empty states.

4. **Report Details & My Reports**
   - Live report lookup by `id` from shared `ReportsContext`.
   - **My Reports** shows only reports posted by the signed-in user with Total / Open / Returned summary cards.
   - Owners can mark reports as **Returned** (with pending-claim reminder when applicable) or **Delete** with confirmation.
   - Status updates and deletions synchronize across Home, My Reports, Report Details, and Claims.

5. **Claim Requests**
   - Students can submit a claim request (10–500 character proof description) on eligible **Found** + **Open** reports posted by others.
   - Duplicate claims by the same student for the same report are prevented both client-side and by a PostgreSQL unique constraint.
   - Claimants view their claim status (`Pending` / `Approved` / `Rejected`) directly on the report details screen.
   - Finders review incoming claims for their own Found reports on **Claim Requests**, showing claimant name, email, description, and Pending/Approved/Rejected counts.
   - Approving a claim updates the claim status, marks the associated report as **Returned**, and rejects other pending claims for that item (with an explicit warning if either follow-up update fails).
   - Bottom navigation displays a pending incoming claims badge on the **Claims** tab.

---

## Project Structure

```text
src/
  app/
    _layout.js                 # Providers (Auth, Reports, Claims) and protected Stack navigator
    index.js                   # Splash screen and session-aware Login/Sign-up entry
    home.js                    # Home route
    report-form.js             # Report submission route
    report-details.js          # Report details route
    my-reports.js              # My Reports route
    claims.js                  # Claim Requests route
  components/
    auth-screen.js             # Login / Sign-up screen with validation & Supabase auth
    bottom-nav.js              # Shared bottom navigation with pending claims badge
    claims-screen.js           # Incoming claim review, status counts, account card & Log Out
    home-screen.js             # Report list, search, filters, loading/error/empty states
    my-reports-screen.js       # Owner's reports, summary cards, Mark Returned & Delete
    report-details-screen.js   # Live report info, owner actions, claim modal & claimant status
    report-form.js             # Lost/Found submission form with validation
    splash-screen.js           # CampusFind splash view
  context/
    auth-context.js            # Supabase Auth session state & actions
    reports-context.js         # Supabase reports CRUD & state sync
    claims-context.js          # Supabase claims submission, review & state sync
  data/
    options.json               # Static categories and campus locations lists
  lib/
    supabase.js                # Supabase client initialization with AsyncStorage
  utils/
    item-helpers.js            # Category icon mapping and date parsing/formatting helpers
    validation.js              # Auth, report, and claim input validation helpers
supabase/
  schema.sql                   # Tables, indexes, RLS policies, and column-level update grants
```

*(Default template `.tsx`/`.ts`/`.css` files from `create-expo-app` were left untouched and are not used by the CampusFind app.)*

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the project root (already ignored by `.gitignore`) based on [`.env.example`](.env.example):

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Never commit `.env` or add a service-role key to the mobile app.

### 3. Configure Supabase Database

1. Open your Supabase project Dashboard → **SQL Editor**.
2. Paste and run the contents of [`supabase/schema.sql`](supabase/schema.sql).
   This creates `public.reports` and `public.claims`, indexes, unique duplicate-claim protection, Row Level Security (RLS) policies, and column-level `UPDATE (status)` permission on `public.claims`.
3. Under **Authentication → Providers → Email**, ensure Email authentication is enabled. (With **Confirm Email** enabled, users must confirm their `@pucit.edu.pk` email before logging in.)

### 4. Run the App

```bash
npx expo start
```

Open the QR code in **Expo Go** on Android/iOS, or run on an emulator using `npm run android` / `npm run ios`.

---

## Known Limitations & Scope Notes

- **Backend choice note:** An earlier course sample document referenced Firebase; the implemented backend for this project uses **Supabase** (Auth + PostgreSQL with RLS).
- **Email confirmation rate limit:** Supabase's default free-tier mailer has a strict email rate limit, and university inboxes may filter automated emails to spam. Pre-confirm test accounts before live demos.
- **No photo uploads / chat / push notifications / maps:** Intentionally kept out of scope per the semester project specification.
- **Client-side claim approval sequence:** Approving a claim updates the claim status, rejects competing pending claims, and marks the report as Returned via separate authenticated Supabase calls (with explicit partial-warning alerts if a follow-up update fails).
- **Automated testing & linting:** ESLint and Jest are not configured in this repository. Verification was performed using Babel JS/JSX parsing, validation/helper logic checks, and Expo Android Metro bundle exports.
- **Template files:** Unused starter files from `create-expo-app` (`.tsx`, `.ts`, `tsconfig.json`) remain untouched in the repository; all CampusFind code is JavaScript/JSX.
