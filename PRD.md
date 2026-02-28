# BodyScan — Product Requirements Document

## 1. Overview

BodyScan is a mobile-friendly web app for periodic personal health self-assessments. Users complete a structured "body scan" — recording observations across 12 major physiological systems — and track changes over time. The app is fully client-side with no backend; data lives in localStorage with JSON export/import for backup.

## 2. Problem Statement

Tracking personal health observations consistently is difficult. Most people only think about their body systems reactively (when something hurts). BodyScan provides a structured, periodic prompt to check in with every major system, building a personal health log that reveals patterns over time.

## 3. Target User

- Health-conscious individuals who want to maintain a personal health journal
- People preparing for doctor visits who want organized notes on symptoms and changes
- Anyone interested in building awareness of their body through regular self-assessment

## 4. Core Features

### 4.1 Body Scan (Primary Flow)

**Description:** A guided self-assessment covering 12 body systems.

**User Story:** As a user, I want to systematically check in with each body system so I can record observations and notice changes.

**Requirements:**
- Display all 12 body systems as scrollable cards on a single page
- Each card shows the system name, icon (emoji), and guiding questions
- Each card has a free-text textarea for recording observations
- Optional quick-status pills per system: Good / Concern / Needs Attention
- Auto-save draft to localStorage every 30 seconds (key: `bodyscan-draft`)
- Explicit "Save Scan" button to finalize and persist
- Optional label field for the scan (e.g., "February Check-in")
- Existing scans can be reopened and edited

### 4.2 Home / Dashboard

**Description:** Landing page with a summary of the last scan and a call-to-action.

**User Story:** As a user, I want to see a quick summary of my last scan and easily start a new one.

**Requirements:**
- Show date and label of the most recent scan
- Show count of systems with observations and any flagged concerns
- Prominent "Start New Scan" button
- If no scans exist, show a welcome message with onboarding prompt

### 4.3 History

**Description:** Browse past scans and compare observations over time.

**User Story:** As a user, I want to review my past scans and track how specific systems change month over month.

**Requirements:**
- **All Scans view:** Vertical timeline grouped by month (newest first). Each entry shows date, label, and count of systems noted.
- **By System view:** Select a body system from a dropdown, then view that system's notes across all scans in chronological order for month-over-month comparison.
- Tapping a scan entry navigates to the full scan detail (editable)

### 4.4 Settings

**Description:** Data management — export, import, and clear.

**User Story:** As a user, I want to back up my data, restore it on another device, and clear it if needed.

**Requirements:**
- **Export:** Download all scan data as `bodyscan-export-YYYY-MM-DD.json`
- **Import:** File picker to upload a JSON file. User chooses between:
  - *Replace:* Overwrite all existing data with imported data
  - *Merge:* Add imported scans (skip duplicates by ID)
- **Clear Data:** Delete all scans from localStorage with confirmation dialog

## 5. Data Model

### 5.1 Body System Definitions (Static)

12 systems derived from `health_tracker.csv`:

| System | Icon | Guiding Questions |
|--------|------|-------------------|
| General Health | :stethoscope: | Energy level, sleep patterns, fatigue/weakness |
| Cardiovascular System | :heart: | Chest pain, shortness of breath, palpitations, exercise, resting heart rate |
| Respiratory System | :wind_face: | Difficulty breathing, wheezing, coughing, environmental toxins |
| Gastrointestinal System | :stomach: (placeholder) | Bloating, constipation, diarrhea, digestive issues, weight changes |
| Musculoskeletal System | :bone: | Joint pain, stiffness, weakness, flexibility, range of motion, exercise |
| Nervous System | :brain: | Memory/cognition changes, headaches, dizziness, balance |
| Skin | :hand: (placeholder) | Unusual moles/rashes/lesions, color/texture changes, sunscreen use |
| Eyes | :eyes: | Vision changes, corrective lenses, last eye exam |
| Ears/Nose/Throat | :ear: | Hearing loss, tinnitus, sinus/allergy symptoms |
| Dental Health | :tooth: | Tooth pain/sensitivity, last dental exam |
| Reproductive Health | :medical_symbol: (placeholder) | Sexual dysfunction, last relevant exams |
| Endocrine System | :balance_scale: (placeholder) | Appetite/thirst/weight changes, sweating, hormonal symptoms, last blood tests |

### 5.2 Scan (User-generated)

```
Scan {
  id: string               // crypto.randomUUID()
  createdAt: string         // ISO 8601
  updatedAt: string         // ISO 8601
  label?: string            // User-provided label
  observations: [           // One entry per body system
    {
      systemId: string
      notes: string
      status?: 'good' | 'concern' | 'needs-attention' | null
    }
  ]
}
```

### 5.3 Storage

- **Primary store:** `bodyscan-data` localStorage key containing `{ version: 1, scans: Scan[] }`
- **Draft store:** `bodyscan-draft` localStorage key containing a partial Scan (auto-saved every 30s)
- **Export format:** JSON file matching the primary store schema with an added `exportedAt` timestamp

## 6. Tech Stack

| Layer | Choice | Rationale |
|-------|--------|-----------|
| Framework | React 19 + TypeScript | Type safety, component model |
| Build | Vite 6 | Fast dev server, optimized builds |
| Styling | Tailwind CSS v4 | Utility-first, mobile-responsive |
| Routing | React Router v7 | Client-side navigation |
| Storage | localStorage | No backend needed, simple persistence |
| Icons | Emoji | Zero-dependency, universal support |

**No other runtime dependencies.** Uses native APIs: `crypto.randomUUID()`, `Intl.DateTimeFormat`, `URL.createObjectURL()`.

## 7. Pages & Navigation

| Route | Page | Description |
|-------|------|-------------|
| `/` | Home | Dashboard with last scan summary + "Start New Scan" |
| `/scan` | New Scan | All 12 systems as cards, save button |
| `/scan/:id` | Edit Scan | View/edit existing scan |
| `/history` | History | Toggle between All Scans timeline and By System view |
| `/settings` | Settings | Export, Import, Clear data |

**Navigation:** Fixed bottom tab bar with 4 tabs — Home, Scan, History, Settings.

## 8. Non-Functional Requirements

- **Mobile-first:** Designed for phone screens (375px+), responsive up to desktop
- **Offline-capable:** Fully client-side, works without network after initial load
- **PWA-ready:** Includes manifest for "Add to Home Screen"
- **Performance:** Instant navigation (SPA), < 200KB bundle
- **Privacy:** All data stays on-device; no analytics, no network requests

## 9. Out of Scope (v1)

- User accounts / authentication
- Cloud sync or backend storage
- Reminders / notifications
- AI-powered health insights
- Photo attachments
- Sharing scans with healthcare providers
- Multi-language support

## 10. Success Criteria

1. User can complete a full body scan (all 12 systems) in under 10 minutes
2. Scan data persists across browser sessions
3. User can compare a specific system's notes across multiple months
4. Data can be exported, cleared, and re-imported without loss
5. App is usable on a mobile phone screen with touch interactions
