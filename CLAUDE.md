# IHINGA AI — Climate Risk Prediction System (frontend prototype)

Final-year project prototype for smallholder farmers in Musanze District, Rwanda.
**Frontend only.** All data is simulated and seeded from `src/data/`; there is no backend.
The project is graded against the teacher's 14-module requirements
(`docs/requirements.md`) and on visual consistency.

Stack: React 19 + TypeScript + Vite 8 + Tailwind v4 (`@tailwindcss/vite`), `lucide-react` icons.

## Where things are

| What | Real path |
|---|---|
| App shell + the whole store | `src/App.tsx` |
| Pages / components | `src/components/` (auth wizards in `src/components/auth/`) |
| Seed data | `src/data/` — six files, see below |
| Types | `src/types.ts` |
| Kinyarwanda | `src/translations/rw/` (every page) and `src/translations/signInTranslations.ts` (sign-in, sign-up); how it works: `src/i18n/translate.ts` |
| Images | Existing five: `src/assets/images/` (imported directly). New media: `public/media/` (served at `/media/…`) |
| Docs | `docs/` — `requirements.md`, `remaining-work.md`, `demo-script.md`, `media-manifest.md`, `fix-in-code-later.md` |
| Skills | `.claude/skills/<name>/SKILL.md` |

The three skills (`ihinga-design-system`, `ihinga-new-page`, `ihinga-media-prompts`) are
installed at the repo root in `.claude/skills/`.

## The store

The "shared store" is React `useState` in `src/App.tsx` (lines ~65–260). There is no store
module, no context and no reducer; state is passed down as props. Fields:

`warnings` · `reports` · `thresholdRules` · `userSettings` · `messages` · `chatMessages` · `chatJoins` · `chatMutes` · `removedMessages` · `accounts` ·
`accessRequests` · `generatedReports` · `savedItemIds` · `readNotificationIds` ·
`coopMembers` · `coopGroupRecords` · `meetings` · `equipmentBookings` · `rolePermissions` ·
`auditEvents` · `loginAttempts` · `securitySettings` · `dataSources` · `processingRuns` ·
`processingSettings` · `messageTemplates` · `voiceSettings` · `rainForecasts` ·
`stationReadings` · `cropAdvisories` · `warningDeliveries` · `riskTypes` · `sectorRegister` ·
`warningConfirmations` · `warningReminders` · `adviceFeedback` · `adviceShares` ·
`planAheadItems` · `cropPlantings` · `farmJobs` · `calendarReminders` · `pastSeasons` · `coopJoinRequests` · `trainingMaterials` · `trainingShares` · `reportSchedules`

Derived once in `App.tsx` and passed down: `coopGroups` (`computeCoopGroups`), `coopSummary`
(`computeCoopSummary`), `sectorForecastRisk` (`computeSectorForecastRisk`), `affectedSectors`,
`districtClimateRisk`, and for the farmer `farmerMember`, `farmerMeetings`, `farmerBookings`,
`farmerForecast`, `farmerReading`, `farmerWeatherSummary`, `farmerAdvisories`, `farmerCropRisk`,
`farmerPlanItems`, `farmerCropPhases`; and `districtCropRisk` for other roles.

Open tabs share the store: `useTabSync` (`src/useTabSync.ts`) broadcasts every change over a
`BroadcastChannel` and a new tab adopts the store of an open one, so an officer in one tab and a
farmer in another see the same data. UI state (role, view, sign-in) stays per tab. Nothing is
persisted: closing every tab or Reset demo (which also reaches the other tabs) starts from the seed.
Add every new store field to `storeSnapshot` in `App.tsx` as well as to Reset demo.

UI-only state alongside them: `role`, `currentAccountId` (who is signed in), `currentView`,
`previewMode`, `drawerContent`,
`searchQuery`, `toastMessage`, `isAuthenticated`, `hasUnsavedSettings`, plus the
message-composer, schedule-meeting, report-modal and session-timeout flags.

Seed data lives in six files, not one:

- `src/data/musanzeData.ts` — `NOW`, `MUSANZE_RECORD`, `INITIAL_WARNINGS`,
  `INITIAL_THRESHOLD_RULES`, `INITIAL_USER_SETTINGS`, `COOPERATIVE_DATA`,
  `INITIAL_COOP_MESSAGES`, the 15 sectors, the rainfall series,
  Uploads belong to the officer (sidebar "Weather data", permission `upload_weather_data`); the
administrator keeps the feed connections, sync and schedules (`manage_data_sources`). Audit
actions: "Uploaded station readings", "Uploaded rain forecast". `SECTOR_BASE_FORECAST_RISK`, `computeSectorClimateRisk`, `computeDistrictClimateRisk`,
  `isWarningRelevantToFarmer`. Cooperative: `INITIAL_COOP_MEMBERS` (186, built by
  `buildInitialMembers()`), `INITIAL_COOP_GROUPS`, `INITIAL_COOP_MEETINGS`,
  `INITIAL_EQUIPMENT_BOOKINGS`, `COOP_EQUIPMENT`, `BOOKING_SLOTS`, `COOP_CROP_WINDOWS`,
  `TRAINING_MATERIALS`, `COOP_DIRECTORY`, `REGISTERED_MUSANZE_FARMERS`, and the helpers
  `computeCoopGroups`, `computeCoopSummary`, `computeCoopPerformance`, `memberReportsFor`,
  `messageReachesMember`, `meetingReachesGroup`, `findBookingConflict`. Date helpers computed
  from NOW: `NOW_DATE`, `parseDMY`, `formatDMY`, `formatDayShort`, `formatDaysAgo`.
- `src/data/districtReportsData.ts` — the 52 field reports
  (`INITIAL_52_DISTRICT_REPORTS`, re-exported as `INITIAL_52_REPORTS` from `musanzeData.ts`).
- `src/data/reportsModuleData.ts` — `INITIAL_GENERATED_REPORTS`.
- `src/data/chatData.ts` — `INITIAL_CHAT_MESSAGES` and every Messages helper (`computeChatRows`, `chatBubbles`, `shortAgo` …).
- `src/data/farmCalendar.ts` — the farmer's season calendar: `buildCalendarItems`, `computeCalendarDangers`, reminders, last season.
- `src/data/rwandaAdminData.ts` — `INITIAL_USER_ACCOUNTS` (11, incl. two waiting for
  approval), `INITIAL_ACCESS_REQUESTS` (2), `DEMO_ACCOUNT_ID_BY_ROLE`, sector/cell lists,
  `validateRwandaPhone`, `maskPhone`, `maskEmail`, `SAMPLE_MEMBER_IMPORT_CSV`, `parseMemberCsv`.
  Admin data in `musanzeData.ts`: `ROLE_LABELS`, `ROLE_ORDER`, `PERMISSIONS`,
  `INITIAL_ROLE_PERMISSIONS`, `INITIAL_AUDIT_EVENTS`, `INITIAL_LOGIN_ATTEMPTS`,
  `INITIAL_SECURITY_SETTINGS`, `INITIAL_DATA_SOURCES`, `INITIAL_PROCESSING_RUNS`,
  `INITIAL_PROCESSING_SETTINGS`, `PROCESSING_STAGES`, `simulateProcessingRun`, `INITIAL_MESSAGE_TEMPLATES`,
  `INITIAL_VOICE_SETTINGS`, `SMS_OPT_OUTS`, `SMS_REPLIES`, `SCHEDULED_MESSAGES`,
  `SAMPLE_RAIN_GAUGE_CSV` / `parseRainGaugeCsv`, `computeSignInAnomalies`.

Prefer `musanzeData.ts` for new shared data. Never hard-code a number in a component.

## Golden rules (never break these)

1. **One source of truth.** All data comes from `src/data/` through the store in `App.tsx`.
   Components never hard-code numbers, names, dates, risk levels or captions.
   Every count, percentage, comparison and total is **computed** from the store.
   Each data type exists exactly once in the store (one `warnings`, one `reports`, one `messages`, …).
2. **NOW = Monday 28/09/2026, 14:00** (`NOW` in `musanzeData.ts`).
   Every countdown, "x ago" and date is computed from NOW.
3. **Design System v3 only.** Read `ihinga-design-system/SKILL.md` before writing any UI.
   No new colours, fonts, radii or shadows.
4. **Risk colours mean risk.** Amber/orange/red are only for Watch/High/Critical. Show the level with a label
   on the card, never with a thick coloured stripe along its edge (removed everywhere 01/01/2027).
   Never for decoration, counts, status chips or progress bars.
5. **Risk scale is exactly:** Low · Watch · High · Critical (`RiskLevel` in `src/types.ts`).
   Nothing else ("Moderate", "Normal" are bugs).
6. **Sector climate risk** = the higher of (a) the sector's forecast risk and (b) active
   *weather* warnings covering it. Forecast risk = the highest level the sector's 10-day rain
   forecast (`rainForecasts`) reaches under the officer's rain rule in `thresholdRules`
   (24 h: 40 Watch · 60 High · 80 Critical), computed by `computeSectorForecastRisk`.
   Pest/disease warnings do not change climate risk.
   District risk = highest sector climate risk. Implemented in `computeSectorClimateRisk` /
   `computeDistrictClimateRisk` (both take the forecast-risk map) — use those, never re-derive
   risk in a component.
7. **Sentence case** for every label, heading and button. No ALL-CAPS text.
   Exception: the brand is always written **IHINGA AI**.
   (Sidebar labels are sentence case; some page headings and KPI labels are still Title Case — Task 9.)
8. **Plain language** on farmer-facing screens: short sentences, max 10 words per action,
   no scientific names or technical terms.
9. **No module numbers in the UI.** Module numbers belong in documentation only.
10. **No invented statistics.** Any number without a source in `src/data/` is either removed
    or labelled "Estimate" / "Illustrative".
11. **No implied official affiliation.** Never present the prototype as endorsed by the
    Government of Rwanda, RAB, Meteo Rwanda or MINAGRI. External feeds are labelled "simulated".
12. **Dates DD/MM/YYYY.** Never use the native date input (currently true — no `type="date"`
    anywhere). Use `DatePicker` (`src/components/DatePicker.tsx`) and `PillSelect`
    (`src/components/PillSelect.tsx`) for every new form. Date/time ranges use
    `DateTimeRangePicker` (Starts/Ends = date + half-hour pill, optional "Next 24/48/72 h" chips
    from NOW); store the two values (`startsAt`/`endsAt`, 'DD/MM/YYYY HH:MM') and build the text
    with `formatTimeframe()` — never a typed range. 6 older native `<select>` elements
    remain; replace them in the consistency pass (Task 9).
13. **The floating demo control never covers content.** `<main>` carries `pb-32` (128px) —
    keep it at ≥ 96px.
14. **Reset demo** (`handleResetDemo`, `App.tsx`) must restore every store field to its
    initial value, including anything created during the demo. It currently resets all
    forty-three fields; add every new field you introduce (also to `storeSnapshot`, which syncs open tabs).
15. **Keep it simple — never overwhelm users.** One clear component per question; never show the
    same data twice (e.g. a chart and day cards, a map and per-type bars). Fold extra detail into
    that one component (filter chips, tap for detail) instead of adding sections. Every
    requirement in `docs/requirements.md` must still be met.

## Roles (one shared store, desktop unless noted)

`AppRole` in `src/types.ts` is exactly `'farmer' | 'officer' | 'cooperative' | 'researcher' | 'admin'`
(`'cooperative'` = cooperative leader). It is the one set of role names: the app shell,
`UserAccount.role`, sign-up (`SignUpRole`) and access requests (`ApprovalRole`) all use it.
Display names come from `ROLE_LABELS`. Account status: `active · pending · suspended · rejected · invited`;
only `active` accounts can sign in. **Only farmers sign up** (the sign-up wizard is farmers-only, so
account-creation spam cannot bury real officials). A farmer can also sign up with Google, Apple,
Microsoft or Facebook (sign-up only, simulated: `SocialSignUp.tsx`, providers and made-up `.demo`
people in `SOCIAL_SIGN_UP_PROVIDERS`): the provider window shares name and email (an email that
already has an account is stopped — staff are told to sign in), then Phone → Password → Verify
(246810), and the farmer is signed in with no farm (`farmerDetails` undefined, `signedUpWith` set).
Home asks "Add your farm" and Settings opens on the farm form; saving writes `farmerDetails` back to
the account. Cooperative leaders, officers, researchers and
administrators are created by the administrator (Users & access → "Add user", `InviteUserModal`):
the account starts `invited`, an invitation email is shown (simulated), and the first sign-in with
that email asks the person to set a password (`accept_invite` in `SignInView`, then the two-step
code if their role needs it). "Resend invitation" is on the user row. The seeded access requests
(Esther, Celestin) stay as earlier requests. Officers and administrators need the two-step code.

| Role | Sign-in identifier | Password | Lands on |
|---|---|---|---|
| Farmer — Jean-Baptiste Ndayisaba | +250 788 000 012 | demo1234 | Farmer dashboard (desktop + mobile M1/M2) |
| Cooperative leader — Aline Uwimana | +250 788 000 034 | demo1234 | Cooperative dashboard |
| Agricultural officer — Claudine Mukamana | claudine.m@ihinga.demo | demo1234 | Officer dashboard |
| Administrator — Grace Ingabire | grace.i@ihinga.demo | demo1234 | Admin dashboard (two-step 246810) |
| Researcher — Diane Uwase | diane.u@ihinga.demo | demo1234 | Research dashboard |

Waiting for approval at the start of the demo: Esther Nyirabagenzi (officer,
esther.n@ihinga.demo) and Celestin Ndayambaje (cooperative leader, +250 788 000 072).
Suspended: Theophile Nsabimana (farmer).

The two-step verification code is **246810** everywhere it is asked for (officer sign-in,
sign-up, forgot password). Other seeded account details: officer phone +250 788 000 014,
staff id MUS-AO-4401; Aline's email aline.u@musanzepotato.coop, cooperative registration
RCA/2021/0492.

Jean-Baptiste has **one** record: the sign-in account `acc-farmer-jb` (`rwandaAdminData.ts`):
phone +250 788 000 012, email j.ndayisaba@musanzecoop.rw, Kinigi sector, Bisoke cell, 1.8 ha,
Musanze Potato Growers Cooperative, Kinyarwanda. `INITIAL_USER_SETTINGS` is derived from it
with `userSettingsFromAccount()` (`musanzeData.ts`), and `handleSignInSuccess` uses the same
function, so his profile is identical before and after sign-in. Alerts by SMS is a default
setting, not an account field. His cooperative membership is the member record `mem-jb`
(Member, Kinigi growers) in `coopMembers`, never a profile field; App finds it by full name
(`findMemberByName`). Cooperative messages, meetings and sprayer bookings reach him only
through that record.

Cooperative members (`coopMembers`) are the one record of who is in which group, their role,
and which warnings they acknowledged. Group records (`coopGroupRecords`) hold only name,
sector and earlier-season report counts. Everything else is **computed** by
`computeCoopGroups()`: member counts, lead, active warnings and levels (from `warnings`),
acknowledgement (from members), and member field reports (from
`reports`, matched on "First L." name + sector, the same records the officer sees). A warning
issued in the demo starts at 0 acknowledged. Risk colours come from `RISK_LEVEL_COLORS`.
`COOPERATIVE_OPTIONS` (`rwandaAdminData.ts`) is the one list of Musanze cooperatives, used by
sign-up and Settings.

Views per role come from `src/components/Sidebar.tsx`. Cooperative pages:
`CooperativeMembersView` (Members · Groups · How we are doing · Other cooperatives, sub-parts in
`src/components/coop/`), `CooperativeMeetingsView` (list of what is coming + calendar) and
`CooperativeTrainingView` (book a sprayer + lessons). Meetings show on the farmer's
`CropCalendarView` under "Cooperative events" and in the farmer bell (type `meeting`).

## Key data (must stay consistent everywhere)

- District risk Watch. Watch sectors: Kinigi, Busogo, Remera, Muhoza (4 of 15). Farmers: 4,120.
- Active warnings: **Heavy Rain Influx** (Watch · Kinigi, Busogo, Remera · Tue 02:00–14:00, peak 48 mm ·
  issued 13:35) and **Late Blight Threat** (High · Irish Potato plots · Muhoza & Kinigi · next 48–72 h · issued 13:00).
- Acknowledged: Heavy Rain 1,061 of 1,640 (65%); Late Blight 402 of 690 (58%). Season average 62%.
- Weather: 22°C / 78%. Rain: 10-day ≈185 mm, 30-day 300 mm, normal 13 mm/day
  (`RAINFALL_NORMAL_MM_PER_DAY`; the season chart uses `RAINFALL_NORMAL_MM_PER_MONTH_SEASON_CHART` = 65).
- Field reports: 52 in last 7 days (Kinigi 14).
- Cooperative: Musanze Potato Growers Cooperative, 186 members —
  Kinigi growers 82 · Busogo growers 54 · Muhoza growers 50; member reports 7 d = 11
  (6 · 3 · 2), this season 42; rain-warning acknowledgement 63% (86 of 136).
  Active 30 days 141 of 186 (76%); weekly active 102 · 118 · 133 · 141; average
  acknowledgement 164 of 268 deliveries (61%). Not acknowledged latest warning:
  Kinigi 18 · Busogo 32 · Muhoza 22.
- Meetings: Thu 01/10 14:00 Blight plan for Season A (Kinigi growers) · Mon 05/10 09:00 Seed
  orders for Season B (all) · Sat 10/10 08:30 Field day (all). Sprayers 1–3; bookings start
  Tue 29/09 14:00 (spray window opens).
- Potato advisory: "Don't spray until Tuesday 14:00" / "Heavy rain will wash the spray off your plants."

## Known code drift (fix deliberately, in its own task — don't "tidy" it mid-task)

- **6 native `<select>`** elements, all in `SignUpWizard` (breaks rule 12).
  Settings, Reports, the report form and the phone frame use `PillSelect` / the shared `ReportFlow` now.
- **Rainfall normal contradicts the month total.** 13 mm/day × 30 = 390 mm, but the month
  card says 300 mm is "above normal", and the season chart's normal is 65 mm/month. The values
  now live in one place (`musanzeData.ts`), but the numbers themselves need a decision.
- **Heavy Rain issue time:** `INITIAL_WARNINGS` says `issuedAt: '28/09 13:40'`; the UI and key
  data say 13:35.

Task A (data integrity) fixed: Jean-Baptiste's double seed, Late Blight level in cooperative
groups, hard-coded 13 mm normal, composer group list, sidebar Title Case, RAB staff id, stale
210 mm comment, media manifest paths.

Task 1 (cooperative part 2) fixed: the invented 32% fungicide claim, the hard-coded "186
members under warning" sidebar card, and the farmer bell's hard-coded `'kinigi'` message filter.

Task 2 (admin) added: the administrator role and shell, Users & access (Users · Access
requests · Permission matrix · Bulk import), and one role naming (`'cooperative_leader'` is
gone). Tasks 3–5 followed in the same branch: `AdminSecurityView` (Audit log · Login
activity · Data access · Security settings), `AdminDataSourcesView`, `AdminProcessingView`,
`AdminNotificationsView` (Messages · From farmers · Removed messages · Wording and calls).
`auditEvents` records sign-ins, warnings, report decisions and opens, exports, messages,
meetings, bookings and every admin action. Security settings are live: the two-step roles,
lock-after-N-failures and the inactivity timeouts drive sign-in and the session timer.
Task 6 (researcher) added `ResearcherDashboardView`, `ResearcherModelView` (forecast vs
observed, accuracy by horizon, warning hit rate, report-based validation) and
`ResearcherFieldDataView` (anonymised reports + CSV). Field data and its export are gated by the
permission matrix (`view_research_data`, `export_data`). Reports offers research types
("Model validation", "Field data summary") to researchers. Research helpers in `musanzeData.ts`:
`FORECAST_VS_OBSERVED`, `computeForecastSkill`, `LONG_HORIZON_ACCURACY` (illustrative),
`computeWarningHitRate`, `computeReportValidation`, `anonymisedReportId`. No page is a
`PlaceholderView` any more.

Farmer dashboard data sources (after Task 6): weather = latest `stationReadings` entry for the
farmer's sector (officer Weather data → Manual upload adds readings with temperature,
humidity and wind); weather forecast card (`WeatherForecastCard`, no chart: one small card per day for 10 days with rain as the main number, day high/low small) = the sector's series in `rainForecasts` (rain, day high/low; officer "Rain forecast
upload" replaces days); the card's "N mm in 10 days" = sum of the first 10 days, and its wind comes
from the station reading (`windKmh`, optional in the upload); affected sectors = sectors at
Watch or above (`computeAffectedSectors`); crop advice = `cropAdvisories`, written by the
officer on an active warning (Warnings → "Add crop advice"), shown to a farmer only while
that warning is active and only for their sector and crops (`visibleAdvisories`); the map
(`MusanzeRiskMapCard`, Leaflet + OpenStreetMap tiles, no API key) colours Musanze's 15 sectors
with `computeSectorClimateRisk`; the sector shapes are bundled in
`src/data/musanzeSectorBoundaries.json` (geoBoundaries gbOpen RWA ADM3, CC BY 4.0, credited on
the card), so they show even when the tiles cannot load. `SECTOR_BASE_FORECAST_RISK`,
`SECTORS_WATCH_LIST` and `SECTORS_LOW_LIST` are gone. Sources still missing are listed in
`docs/fix-in-code-later.md`.

Officer dashboard (09/10/2026): warning delivery is stored per warning and sector in
`warningDeliveries` (sent and delivered by channel, acknowledged). A farmer's "Acknowledge warning" (`handleConfirmWarning`)
adds one to their sector there, sets `acknowledged` on their member record and keeps `warningConfirmations`; "Remind" and "Call"
(`RemindButton`, `handleRemind`) are kept in `warningReminders` (shown to the admin, and in the bell of a farmer who has not confirmed). App reads `warnings` through
`withDeliveryTotals`, so `channels`, `sectorBreakdown`, `totalSent`, `acknowledgedPct`,
`farmersReached` etc. are always computed — never seed them on a warning. The dashboard (17/12/2026)
answers "What needs me today?": hero count, "Who has seen the warnings" (per sector, Call / Remind),
"Reports to review", and Sectors at Watch or above (all 15 on tap). Farmer counts come
from `sectorRegister` (admin: Users & access → Sector register); a new warning's delivery
records are built from it (`buildWarningDeliveries`). Risk types live in `riskTypes`; each
warning carries `riskGroup` (`weather` | `pest_disease`) and only `weather` raises climate risk
(`isWeatherWarning`). The officer dashboard rows and "Needs your attention" come from
`computeSectorOverview` and `computeOfficerAttention`; `OFFICER_DATA` now only holds the
profile, hero badge and photo.

Crop risk matrix and plan ahead (12/10/2026): **every section's data comes from the (mock) AI
model or from a user through a screen where they enter it — never typed into a component.** The
crop risk matrix is `computeCropRiskMatrix` (`musanzeData.ts`, "Crop risk model (simulated)"): per
sector and crop it reads the 10-day forecast in `rainForecasts` against the officer's rules in
`thresholdRules` (rain 40/60/80 mm, dry spell 7 dry days, temperature +3°C over the 30-day average
high, late blight 85% humidity for 48 h on potato), then raises each cell to any active warning for
that hazard, sector and crop (`hazardForWarning`). Farmers get their sector and crops
(`farmerCropRisk`); other roles get the district maximum (`districtCropRisk`). Late Blight Threat
is what makes potato disease High; ending it drops the cell to Low. Plan-ahead items are the store
field `planAheadItems` (seed `INITIAL_PLAN_AHEAD_ITEMS`), written by the officer under Warnings →
Plan ahead (crop, category Soil · Input timing · Variety · Harvest · Risk mitigation, title,
reason, due by / not before a date, or a season from `PLAN_SEASON_OPTIONS`). A farmer sees items
for "All crops" or a crop they grow (`planItemsForCrops`); bookmarks stay in `savedItemIds`.
Answers to "Was this helpful?" are `adviceFeedback` (the officer reads them beside the advice), advice shared with the cooperative is
`adviceShares` (bell of the leader and the members); printing uses `PrintSheet`.
`CROP_RISK_MATRIX`, `PLAN_AHEAD_DATA` and `OFFICER_CROP_RISK_MAP` are gone.

Crop phases (12/10/2026): the farmer enters each crop's planting date (My season plan → My crops → planting day button — the page was "Crop calendar", then "My crops progress"; store field `cropPlantings`, one row per account and crop). The crop
growth model (`CROP_GROWTH_MODEL`, `computeCropPhase`, "Crop growth model (simulated)") turns days
since planting at NOW into the stage, the stage dates, % to harvest and the harvest window;
"From your officer" is the farmer's active advice or next plan-ahead item for that crop. The
dashboard Seasonal calendar card computes window and phase status from NOW
(`seasonPhaseStatus`, `windowProgress`) and its footer reads the farmer's first crop phase.
`CROP_RECORD` is gone.

My season plan calendar (01/01/2027, parts in `src/components/calendar/`): one list of every dated thing for the farm beside a
five-week calendar. `buildCalendarItems` collects planting, growth stages, harvest, the officer's dated plan-ahead jobs, the
farmer's own jobs (`farmJobs`), meetings and sprayers (the old "Cooperative dates" section is part of it). `computeCalendarDangers`
gives the danger days: active warnings for the farm (`startsAt` / `endsAt`, now also on the seeded warnings), then forecast days at
Watch or above that no weather warning covers. A reminder (`calendarReminders`, account + item id) goes out at 18:00 the day before,
by the channel in Settings (`reminderChannel`), and the admin sees it under Notifications, "Going out next". "This season and last
season" compares `cropPlantings` with `pastSeasons`, both entered by the farmer. `CalendarPrint` is the paper version. The phone's
Season tab shows the same list and reminders; own jobs are added on the computer.

Farmer observations (12/10/2026): "My reports" = `reports` whose `farmer` equals the signed-in
farmer's report name (`reportNameOf`); App stamps that name on every new report, so the modal and
mobile form never type a name. KPIs: reports this season (`reportsThisSeason`, from
`SEASON_START_DATE`), verified, and "Used in forecasts" = `computeReportValidation` on the farmer's
own reports (the same rule as the research page). "Reports near you" = the farmer's sector in the
last `FIELD_REPORT_WINDOW_DAYS`, shown as the community observation map
(`CommunityObservationMap`: Musanze's sectors shaded in greens by report count, type chips re-count
the map, tapping a sector shows its counts by type; covers Module 9 "community observation map" and
"observation analytics"). Seed report
photos are planned files in `public/media/` (media manifest); a missing photo shows no thumbnail.

Report types (13/10/2026): Rainfall · Flood / damage · Crop condition · Pest / disease · Other
(`REPORT_TYPES`). "Other" carries the farmer's own words in `otherType`; show any report's type
with `reportTypeLabel()`. Officers verify reports on Observations → To review; opening a report
under review from the bell goes there (`reviewReportId`), not to the read-only drawer.

Settings: farmers have `FarmerSettingsView` (17/12/2026, one page: language, warnings, farm, profile, password;
any crop can be added beside `CROP_OPTIONS`). Every other role has `SettingsView` (30/12/2026): About you, your
language, keeping your account safe, your last sign-ins (from `loginAttempts`). It reads and writes the account in
`accounts`; a new phone number needs the code (246810), a new password must follow `securitySettings` and match
`account.password` first. Settings and "Forgot password" set `passwordChangedAt`; from then on sign-in accepts only
that password (seeded accounts stay lenient for the demo). Audit: "Updated own profile", "Changed own password".

Cooperative (13/10/2026): one registered cooperative with groups inside it (a group is a team
such as "Kinigi growers", not a cooperative). Only the cooperative leader (board president or
manager, Aline) uses the cooperative dashboard; group leads are farmers on the farmer dashboard.
A farmer who picks a cooperative at sign-up or in Settings creates a join request
(`coopJoinRequests`); the leader accepts it and places them in a group (`suggestGroupFor` picks
the group of their sector). The dashboard (30/12/2026) answers "which members need me today?": one card per group
(climate risk from `computeSectorClimateRisk`, each active warning with "N of M confirmed", most serious first) and
"See who to tell": the officer's `recommendedActions` as "What to tell them", then ticks for who she told — stored in
`CoopMember.toldInPerson`, counted by `memberAcknowledged`, shown "told by leader". Beside it, join requests decided on
the page and the next meeting. Her warning bell opens this dashboard, never the farmer's drawer. Members & groups (30/12/2026): Members ·
Groups · How we are doing · Other cooperatives. The hero names who has gone quiet (`isQuietMember`, `QUIET_MEMBER_DAYS`)
and the group most of them are in; each row has one Open button (`MemberModal`: warnings, role, remove); group cards show
lead, quiet members and the members' reports by type, and "See members" filters the list. There is no group drawer. Who
has not confirmed a warning is only on the dashboard. Meetings (30/12/2026): the hero names the next
meeting; one list of days to come (meetings, crop dates, sprayer bookings) beside a five-week calendar from this week,
where a tap on a day filters the list. She plans a meeting and can cancel one (`handleCancelMeeting`, audit "Cancelled
meeting"), which also takes it off the farmer's season plan and bell. Sprayers are booked under Sprayers & training. The leader's menu has
no Risk forecast or Early warnings pages. A farmer acknowledges once; the officer sees totals, the leader sees names. `COOPERATIVE_DATA.actions`
is gone.

Training (13/10/2026): the agricultural officer writes lessons (sidebar Training →
`OfficerTrainingView`: title, format Guide · Audio · Video, language, length, one-line summary,
steps one per line) in `trainingMaterials`. The officer also
publishes it (all farmers or one sector), which records a `trainingShares` entry; the leader reads lessons and sees which
of her groups have them, but does not send them. A farmer whose group received a lesson gets a bell
item ("New lesson") and a "Learn" row in Recommendations (`lessonsForGroup`); `LessonModal`
shows the steps. Audio and video files are planned media; until then the steps are their script.
`TRAINING_MATERIALS` is gone.
Sprayers & training (30/12/2026, `CooperativeTrainingView`): the hero names the next sprayer that is free after the rain
(`firstFreeDrySlot`, `isSlotInRain`), one table per day where a tap on a free time books it and a booking can be cancelled
(audit "Cancelled sprayer booking"), then the lessons. A lesson without its own picture shows `lessonImage`.

Risk forecast (13/10/2026, reworked 17/12/2026): farmers get `FarmerRiskForecastView` (reworked
01/01/2027: the heading is the answer, then what to do per crop, then the weather as one list; parts shared with the phone in
`FarmerForecastParts.tsx`; levels there are a shape and a word, no filled badge, and no cards on the hero photo). Officers and researchers get `RiskForecastView`: a hero answering "which sectors
reach Watch, and when", the sector-by-day grid (`computeSectorDayGrid`, Warned / Issue warning per
row), then the selected sector in detail (dry spell, temperature, season onset from
`computeHazardCards` / `computeSeasonOnset`, the rain chart whose caption is the computed forecast
skill, `computeForecastSkill`, simulated gauge data) and the district crop risk table.

Admin data (13/10/2026, reworked 30/12/2026): Data sources opens with how many sources need a check, then
late sources (officers to call for hand uploads), the sources that work, and what the forecast does with
them (`FORECAST_MODEL`; simulated, years illustrative, with a note that naming the data owners is not an
endorsement). "Check for new data" checks every automatic source at once. A source added in the demo has
`expectedToday` 0: show it as waiting, never as received. Admin pages use plain words:
`PROCESSING_LABELS` maps the stored technical values (gap method, outlier threshold,
interpolation, aggregation, run trigger and result, source status) to everyday labels.

Data processing (30/12/2026): when the forecast was last updated, the seven steps with what the last update
found, earlier updates, and the cleaning rules as questions. Updates started by hand come from
`simulateProcessingRun`; each `ProcessingRun` stores the `rules` it used, and "Redo today's data" shows only
when the saved rules differ from those. `UnsavedChangesBar` is shared with Safety rules.

Notifications (30/12/2026): Messages (already sent, going out next) · From farmers (SMS questions, confirmations,
who stopped SMS) · Wording and calls (saved only). SMS questions come from `computeSmsQuestions(auditEvents)`: the
officer writes back on Messages, which records `SMS_QUESTION_ANSWERED`; the admin only watches. Opt-outs are `SMS_OPT_OUTS`
(STOP replies + seeded). `SCHEDULED_MESSAGES` belong to a warning and show only while it is active. The
`message_members` permission hides New message for admin and officer.

Messages (30/12/2026, groups reworked 01/01/2027, `src/components/chat/`, officer, farmer and cooperative leader, also in the
phone behind the icon beside the bell): its own look, not a copy of a chat app. Left: who you
can write to, grouped (sector groups with their risk word, the officer, the cooperative). Right: the open chat under a photo
band, where every question keeps its answers under it; with no chat open, what is new and the warnings of your groups. On a
small screen and in the phone frame the chat covers the list. A person can silence a chat (`chatSilences`): it no longer counts on the menu. Four kinds of chat: `group:<sector>`
(farmers and cooperative leaders tap Join and can be in several, `chatJoins`; before joining they see only the name and the
number of members; everyone who joined writes), `coop:<name>` (the members and the leader of the cooperative),
`news:<sectors>` (only the officer writes; stored in `messages`, because it also goes out by SMS and call; a farmer's
"Answer privately" opens the private chat) and `private:<farmer id>`. Groups and private chats are `chatMessages`.
The officer keeps the sector groups in order and the leader the cooperative's (`isModerator`): "Good answer" (officer),
Remove and Mute (`chatMutes`, per group). Removing clears the words in `chatMessages` for good (`removedBy`) and puts a
copy in `removedMessages`, which only the administrator reads (bell, and Notifications > Removed messages). Members can
report a message (`reportedBy`, in the moderator's bell) and delete their own (no copy). The officer's messages have the
green `RoleMark`, a leader's a lighter one. Warnings for a sector appear in its group by themselves and stay pinned while
active; they are read from `warnings`, never copied. An active warning can also be shared in another chat (`warningId`).
Researchers and the administrator do not see the groups. A farmer without the app has a private chat by SMS (Eric, from `SMS_REPLIES`);
writing back records `SMS_QUESTION_ANSWERED`. News and SMS are text only, 160 letters. Voice messages (up to 60 s) and
photos are real recordings and files, kept as data URLs so open tabs share them. What people write is never translated
(`Words`); sample messages have `textRw`. The administrator's "New message" still
uses `MessageComposerModal`.

Reports (30/12/2026, officer, admin and researcher share `OfficerReportsView`; parts in
`src/components/reports/`): All reports (drafts to read and send, then sent) · Sent by themselves (store field
`reportSchedules`, day and time stored as values, `nextScheduleDate`) · This season in numbers. One builder,
`buildReportContent` (`reportsModuleData.ts`), feeds the screen, the PDF, the Excel file and the season tab, and
really limits them to the report's days (`from`/`to`) and sectors; risk and rain are always as of today. PDF and
Excel need the `export_data` permission. Audit actions for these end in "district report".

Admin dashboard (30/12/2026) answers "What needs me today?": open sign-in alerts
(`computeOpenSignInAlerts`: closed by suspending the account or by the audit event
`SIGN_IN_ALERT_CHECKED`), access requests and late data sources as cards to decide on, then "Is
everything running?", who can sign in and the last events. The sidebar counts use the same numbers.

Users & access tabs (30/12/2026): Waiting for you · People · What each role can do (permission
matrix, `PermissionMatrixTab`) · Add many farmers (bulk import) · Farmers per sector (sector register).
`AccessRequestCard` is shared with the admin dashboard; `ROLE_PURPOSE` holds the one-line role descriptions.

Security & audit tabs (30/12/2026): Sign-ins · Who did what (audit log, filtered by `AUDIT_KINDS`;
farmer data access and exports are two of its filters) · Safety rules. A new audit action must match the
right kind in `AUDIT_KINDS`. `SignInAlertCard` is shared with the admin dashboard.

Researcher: the dashboard (30/12/2026) answers "where was it right, and where wrong?": the last 10 forecast days
as ticks and crosses with what was missed, warnings not confirmed, farmer reports that disagree; one button to
Model performance (averages, chart and full lists live only there), and "Data for your research" (forecast CSV
needs `export_data`; field data needs `view_research_data`). `computeWarningHitRate` leaves out active warnings no
report has confirmed yet (`tooEarly`), and `computeReportValidation` leaves out reports not checked yet
(`isConsistent` undefined): show both as "too early", never as wrong. Model performance
(30/12/2026): the hero states the finding (`computeWetDayBias`: too little rain on wet days, `WET_DAY_MM` 15),
then the said / fell chart with wrong days marked, "Did the warnings come true?", "How far ahead can you trust
it?" and "Do farmers' reports agree?" (only sectors that differ are listed). `FORECAST_VS_OBSERVED` compares with the
forecast made the day before, so its score is for **tomorrow**, never for 10 days ahead; month and season are
illustrative. `ResultMark` (right · wrong · too early) is shared with the dashboard. Field data (30/12/2026): type
buttons with counts, sector and forecast-check filters, one Download of exactly the chosen rows. Rows come only from
`anonymiseReports` (no name, cell, photo, description, nor the words typed for "Other") and the file from
`fieldReportsToCsv`; a report nobody has checked is "Not checked yet". Use `isReportReceived` for "reached an officer"
and `REPORT_TYPE_ICON` (`reportTypeIcons.ts`) for report icons.

Landing (14/10/2026): the app opens signed out on the owner's landing page, ported as-is from the
landing project into `src/components/landing/` (`LandingPage` + its sections, her design, video,
motion and Instrument Serif headings — the one exception to Design System v3). Nothing else is attached: no pop-ups (risk map, info, how it works, contact were removed);
section links scroll, every other button opens `SignInView` on sign-in or sign-up (`landingScreen`,
`initialMode`); sign-in has "Back to home" and signing out returns to the landing page. Only text changed: invented numbers replaced by
prototype facts or labelled illustrative, and official-endorsement wording removed.
FAQ page (29/12/2026): `FaqPage` is its own screen before sign-in (`landingScreen === 'faq'`), opened
from the navbar / mobile menu "FAQ", the footer (FAQ, Data & Security, Compliance → the privacy topic)
and the landing teaser (`FaqScreen`: three questions that open the page at that answer, plus "See all
questions"). Questions live in `landing/faqContent.ts` by topic (Getting started · Warnings and advice ·
Weather and forecasts · Your farm reports · Cooperatives and officers · Privacy and the prototype),
in plain farmer words, with app facts read from `src/data/` (`FORECAST_RISK_DAYS`, `REPORT_TYPES`,
`RISK_LEVEL_MEANING`, `MUSANZE_SECTORS`). Search, topic list that follows the scroll (chips on phones),
"Still have a question?", the landing footer. Footer links to landing sections go home and scroll there
(`landingSection` → `LandingPage initialSection`).

Language (30/12/2026): write every page in English; do not add translation calls. `vite.config.ts` points JSX at
`src/i18n/jsx-runtime.ts`, which passes each text, placeholder and aria-label through `t()`, and `t()` looks it up in
`src/translations/rw/` (one file per part of the app). **Every new or changed text needs its Kinyarwanda there**: key =
the English sentence, `{}` = a changing part, `{n}` = a number, put back with {1}, {2}. A text without one stays English;
in development `[...window.__untranslated]` lists those seen so far. App sets the language while rendering
(`language`, from the account; the farmer's `userSettings`; the sign-in page's choice before that). `LanguageSwitch` is in the top bar of every page and on the
sign-in page (`handleChangeLanguage`); Settings shows the same choice. An element with a
`lang` prop is left as written: use it for the two versions of a message. Text used outside JSX (speech, search) calls
`t()` itself. A file starting with `/** @jsxImportSource react */` stays English (the demo bar). The landing page, FAQ
and CSV/Excel files are English only. Read text aloud only with `ListenButton`: it hides when the device has no
voice for the language on screen (most have none for Kinyarwanda), never another language's voice. Never compare or store translated text: the store stays English.

Smaller deferred items live in `docs/fix-in-code-later.md`.

## Cross-role flows (the demo — must always work)

See `docs/demo-script.md`. Never break these when changing anything.

## How to work in this repo

- One page or one fix-list per task. Before starting, read
  `docs/remaining-work.md` and the relevant module in
  `docs/requirements.md`. For new pages follow
  `ihinga-new-page/SKILL.md`.
- Images/video: never generate or download them. Follow `ihinga-media-prompts/SKILL.md`:
  add an entry to `docs/media-manifest.md` and reference the file path with a fallback.
- After each task: run `npm run build` (must pass) and `npm run lint` (`tsc --noEmit`),
  run the checks listed for that task, update the progress section of
  `docs/remaining-work.md`, then commit with git.
- Keep `docs/fix-in-code-later.md` up to date when something is deferred.
