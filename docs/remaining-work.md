# Remaining work (do in this order, one task per session)

Review target date: ~28/10/2026. Each task: follow the `ihinga-new-page` skill, then commit.

## Progress
- [x] Farmer role (dashboard, risk forecast, early warnings, recommendations, crop calendar, observations, settings, mobile M1/M2)
- [x] Officer role (dashboard, warnings, observations review, reports)
- [x] Sign-in, two-step verification, session timeout, sign-up, verification, forgot password
- [x] Cooperative leader — part 1 (dashboard, message composer, cross-role messages)
- [x] Task A — Data integrity fixes (Jean-Baptiste single record, cooperative warning levels computed, rainfall normal in data, composer groups from data, sentence-case sidebar, staff id MUS-AO-4401, media manifest) — 07/10/2026
- [ ] Task B — PillSelect + DatePicker, replace 17 native selects (folded into Task 9). The two components now exist (built in Task 1); only the replacement is left.
- [x] Task 1 — Cooperative leader part 2 (Module 11 + Module 8 sharing): Members & groups (Members · Groups · Performance · Directory), Meetings (shared calendar, schedule meeting → farmer crop calendar + bell), Training (materials, shared sprayer bookings with double booking blocked), dashboard fixes, `PillSelect` + `DatePicker` — 08/10/2026
- [x] Task 2 — Admin: shell, dashboard, Users & access (Module 13, Module 2): Grace's account (two-step), admin sidebar, dashboard, Users · Access requests · Permission matrix · Bulk import, approval lets the account sign in, one set of role names, `auditEvents` store — 08/10/2026
- [x] Task 3 — Admin: Security & audit (Module 14): audit log (filters, CSV, user timeline), login activity + failed sign-in alert, data access & export tracking, live security settings — 08/10/2026
- [x] Task 4 — Admin: Data sources + Data processing (Modules 3, 4): source cards, missing-data alerts, connection wizard, manual CSV upload; pipeline with Run now / Reprocess, run history, quality metrics, settings — 08/10/2026
- [x] Task 5 — Admin: Notifications, SMS & voice (Module 10): message history + delivery by channel, templates (EN/RW, 160-char counters), voice settings, opt-outs (Jean-Baptiste joins when he stops SMS), SMS inbox, scheduled messages, broadcast composer — 08/10/2026
- [x] Task 6 — Researcher role (Module 5 model performance, Module 12 research reports): research dashboard, model performance, anonymised field data + CSV (permission-gated), research report types, demo account in sign-in and switcher — 08/10/2026
- [x] Farmer dashboard data sources: rain thresholds as numbers drive sector forecast risk, station readings (weather), forecast series (rainfall outlook, month total), computed affected sectors, officer-written crop advice linked to warnings, admin uploads for readings and forecast, map colour from district risk — 08/10/2026
- [x] Farmer dashboard weather forecast card replaces the rain-only outlook: now (latest station reading incl. wind), next 10 days as rain (with the officer's Watch line) or day high, and an 8-day row with high/low, rain and the level the rain reaches. Forecast upload takes optional temp_max_c / temp_min_c; station upload optional wind_kmh — 10/10/2026
- [x] Officer dashboard computed: warning delivery per sector (`warningDeliveries`), admin sector register, officer-added risk types (weather or pest and disease), duplicate reason and "Update that warning instead" next to Send, sector counts and "Needs your attention" computed; cooperative and reports pages read the same delivery records — 09/10/2026
- [x] Officer weather-data uploads + real map (Module 3 manual upload, Module 6 map): station-reading and rain-forecast uploads moved from Admin › Data sources to the officer's Weather data page (admin keeps connections, sync, schedules; new permissions `upload_weather_data` / `manage_data_sources`); Leaflet + OpenStreetMap map of Musanze's 15 sectors coloured by computed sector climate risk, geoBoundaries shapes bundled and credited — 09/10/2026
- [x] Crop risk matrix from the crop risk model (Module 5) and officer-written plan ahead (Modules 7, 8): every matrix cell computed from the forecast, the warning rules and active warnings (`computeCropRiskMatrix`, labelled simulated); officer Warnings → Plan ahead adds, edits and removes items (crop, category, title, reason, due date or season) in the new store field `planAheadItems`; farmers see only items for their crops — 12/10/2026
- [x] Crop phases (Module 8): farmer-entered planting dates (`cropPlantings`) + crop growth model (simulated) compute stage, stage dates, % to harvest and harvest window from NOW; dashboard Seasonal calendar card computed from NOW — 12/10/2026
- [x] Farmer observations computed (Module 9): my reports by signed-in name, reports this season, verified, used in forecasts (report validation), reports near you in the last 7 days by sector and type; external seed photos replaced by planned media files — 12/10/2026
- [x] Community observation map (Module 9): "Reports near you" is one map of the 15 sectors shaded by 7-day report count, type chips re-count it, tap a sector for its counts by type (replaces the per-type bars) — 13/10/2026
- [x] Farmer settings simplified (Profile · Farm · Messages · Password, PillSelect, any crop can be added); custom "Other" report type; officer opens reports to review on the review page — 13/10/2026
- [x] Cooperative dashboard "Needs you today" (Module 11): join requests from sign-up and Settings accepted into a group, per-group not-acknowledged with Remind / Told in person, officer advice and plan-ahead to pass on; typed actions, coordination note and duplicate message list removed — 13/10/2026
- [x] Training lessons (Module 11): officer adds / edits / removes lessons, cooperative leader shares them with groups, farmers open them from the bell or Recommendations → Learn — 13/10/2026
- [x] Sign-in brand block (IHINGA AI · Musanze District) is now a button that returns to the landing page from sign-in, sign-up, two-step, invite and forgot-password — 25/11/2026
- [x] Broadcast messaging moved from the cooperative leader to the agricultural officer — 26/11/2026. The `messages` store field is now officer sector broadcasts: `CoopMessage.groups` → `sectors`, `messageReachesMember` → `messageReachesSector`, and counts come from the admin sector register. The officer gains a Messages page (sidebar + topbar search) with a sector broadcast composer; the cooperative leader loses the Messages page, the "Message members" hero pill, the group/member "Message" actions, the "pass on" send buttons and the training-share composer. Lesson publishing moved to the officer's Training page (Publish → all farmers or one sector); farmers still get the bell item and "Learn" row. Farmer bell notifications and Settings now describe officer broadcasts. Admin history lists them as "Sector broadcasts".
- [x] Farmer home screen simplified for low-literacy users — 28/11/2026. The hero is now the dominant card with one headline, one plain action sentence (built from the most urgent advice) and one button (extra buttons dropped); the duplicate KPI strip is gone. Crop advisories come right after the hero, show only the 2–3 most urgent for the farmer's crops and drop the officer-only stat rows, "Window" labels and progress bars. The forecast shows the next 3 days with big icons and one word each, with the full 10 days behind "See 10 days". New data helpers: `mostUrgentAdvisories`, `actionSentenceFrom`.
- [x] Farmer home screen, second pass — 28/11/2026. Recent alerts are merged into one "What to do today" list, so an alert without an action is never shown. Risk levels use traffic-light dots and plain words ("Be careful", "Act today"), millimetres are replaced by "Light rain / Heavy rain / Very heavy rain", and the spray advice is now exact: "Spray today or Monday. Do not spray on Tuesday." The risk map moved behind a "See my area" link (new My area page), and the seasonal calendar is one line on home ("Planting season is open, 52% passed") with the full card on the Crop calendar page. New helpers: `farmerRiskWord`, `seasonOpenLine`, `forecastOutlookWord`.
- [x] Farmer Alerts page simplified — 29/11/2026. Active warnings sorted most-urgent-first. Farmer-facing plain titles (`farmerTitle`, e.g. `Heavy rain coming Tuesday` / `Your potatoes may get disease`) + exact `farmerAction` on the card; `Show me how` only opens detailed steps. `Category` line removed; grey Affected area/Timeframe collapsed to one sentence naming only the farmer's sector. Thick colored left border + tinted card + large icon + large severity pill (`farmerRiskWord`). Full-width large green `Show me how`; `Listen` (speechSynthesis); whole card tappable. Duplicate times dropped (`shortAgo`, `issuedAt` removed); `You have until X.` from `until`. Redundant `Alerts · n active` + `Active warnings (n)` collapsed to one count; bell-vs-active explanation; card group `Advice`. `Warning history` hidden behind `See past alerts`. `Category` removed in `DetailDrawer`. Search bar hidden in farmer view; demo `FloatingDeviceSwitcher` hidden for `role==='farmer'`.
- [x] `CropCalendarView` renamed **My crops progress** — 30/11/2026. `This month` one large card (`Planting time. Plant your potatoes by 10 Oct.` + `actionAdvice`, e.g. `Hold fungicide spray until Tuesday rain clears`, 16px+). Merged month strip + seasonal calendar into one `Plant / Grow / Harvest` timeline with `You are here.`; `52% passed` + date ranges removed. Month cards simplified: big month, one icon, `Plant/Weed/Harvest`, `Wet/Dry`; `Bulking & podding`, `Maturation`, `Tuber initiation` dropped. Only next 3 months + `See later months`. Cooperative events next 2 + `See all`, `Booked for you` green. `Crop phases` moved to tap, one-line `Your potatoes are growing well. Next: tubers start forming in about a week.`. `Crop growth model (simulated)`, `Seasonal agronomic schedule...` removed; `What to do each month`. `Crop calendar` renamed. Search bar + demo bar hidden for `role==='farmer'`.
- [x] `RecommendationsView` "Coming up" simplified — 30/11/2026. Order: Act this week (3 cards), Listen and learn, Coming up. `Plan ahead` → `Coming up`; one-line `Season tasks...` removed. Each row = icon + one instruction + bold date + `Show me how`; dropped description, officer line, category/crop micro-labels (`Input timing`, `Variety`) into the `Show me how` `DetailDrawer`. Only 2 rows + `See all tasks`. Min ~16px text. `formatPlanDue` plain (`by`/`after` + `formatDayShort`, `before next season`); `Wait to put fertilizer on your maize until the storm passes.`; `Before Season 2027 B` → `before next season`. `PlanAheadItem` no longer shown for farmers as `Plan ahead`. Bookmark removed from `Coming up`. Crop filter + `For you / Saved` hidden. `Learn` → `Listen and learn`, bigger, `Play`, `Listen · length`, Kinyarwanda. Officer credit once: `Advice from Claudine, your officer` + photo (`OFFICER_DATA`). Bottom quiet `You get advice by SMS in Kinyarwanda · Change`; moved delivery off top. `CropAdvisory` `farmerTitle`, `farmerAction`, `until`. `planAheadToAdvisory`. `Coming up` `Show me how`. Search bar + demo bar hidden for `role==='farmer'`.
- [x] Farmer sidebar "More" dropdown: one chevron, indented sub-items, one highlight; opens itself on a More page — 17/12/2026.
- [x] Farmer Risk forecast simplified (`FarmerRiskForecastView`) — 17/12/2026. Two cards only: Weather (heavy rain · dry spell · heat, one plain sentence each from `computeHazardCards` `farmerText`, with `farmerRiskWord`) and Your crops (worst first, plain reasons from `farmerCropRiskLines`, tinted by `cropRowLevel`, "What should I do?" opens the officer's advice). Dropped for farmers: horizon tabs, Export CSV, rain total card, rainfall chart (the 10 days are on Home), sector ranking (Home → See my area), crop risk matrix and model caption. Officers and researchers keep `RiskForecastView` unchanged.
- [x] Season onset + farmer Risk forecast redesign — 17/12/2026. `computeSeasonOnset` ("Season onset (simulated)": first day starting 3 days with ≥ 20 mm on ≥ 2 rainy days and no dry spell after it as long as the officer's dry-spell rule; usual start = planting window start; unknown gap when it is already raining on the first forecast day). Officers/researchers: a fifth "Season onset" card on Risk forecast. Farmers: the page now says what it is for in a hero ("The next 10 days in Kinigi" · "What weather is coming, and what it means for your crops." · Listen) with four tiles inside it (heavy rain, dry days, heat, planting rains + "Plant by"), then "Your crops" as photo cards, most at risk first, each with "What should I do?". Rule followed: every page states its purpose in its heading and answers it first (W3C cognitive accessibility pattern "Make the purpose of your page clear").
- [x] Farmer Observations simplified — 17/12/2026. Hero states the page's job ("Tell us what you see in your field" · "Your reports warn farmers near you and make the forecast better.") with the one action, a big "Report what you see" button, and one thank-you line computed from the store, which replaces the three KPI cards. My reports: reports that need the farmer come first as cards with the action on them ("Not sent yet" → Send again; "Your officer needs more" shows the officer's question → Add a photo / Answer your officer), then the rest in plain words ("Checked by your officer", "Officer is checking", "Not used") with the day, 3 shown + "See all". Location line dropped (always their farm). "What farmers near you saw": the sector's last-7-day counts as icon tiles (Rain · Flooding · Crops · Pests); the community observation map (Module 9) is behind "See the map of Musanze", plus "Seen the same? Report it".
- [x] Farmer report flow (`ReportObservationModal`) rebuilt — 17/12/2026. "Report what you see · It takes one minute. Your officer will check it." with a step bar (Step 1 of 3). 1) What did you see? Five big tiles in plain words (Rain · Flooding or damage · My crops look bad · Pests or disease · Something else); one tap moves on. 2) Take a photo first, then one-tap phrases per type (`REPORT_QUICK_PHRASES`), then optional own words; a phrase, words or a photo is enough. 3) When: day chips for the last 7 days from NOW (Today selected); Where: "On my farm" (sector · cell) selected, or "Somewhere else" with `PillSelect` sector and cell. "No network? We keep your report and send it later." Then a thank-you screen (the toast is silenced for this form). Removed: the district select (Musanze only), three native `<select>`s, and the calendar hard-coded to September 2026.
- [x] One report button per page — 17/12/2026. On Observations the sidebar Report button is hidden (the hero's "Report what you see" is the same action) and "Seen the same? Report it" is removed.
- [x] Farmer Settings (`FarmerSettingsView`) — 17/12/2026. One page, no tabs: "Your settings" + purpose line, then Language (two big tiles), Warnings and advice (SMS · Voice call · App only tiles, four switches, Stop all SMS) which save at once with a "Saved" note, then Your farm, About you and Password as plain summaries with "Change" opening a small form with Save / Cancel. Bigger text (14–19 px) and touch targets. Phone change goes through the officer. Other roles keep `SettingsView` with its tabs.
- [x] Home and Alerts follow the clear-purpose rule (W3C cognitive accessibility, "Make the purpose of your page clear") — 17/12/2026. Home hero: badge "Your farm today", the weather headline, then `homeTodoSentence` ("You have 3 things to do today.") instead of repeating the first card's action, and Listen (reads the headline and every card) instead of "See what to do" (the cards are right below). "What to do today · For your crops. Most urgent first." in bigger type. Forecast footer in plain words (`plainForecastSource`: "Forecast updated 28/09 12:00 (simulated)"). Season card renamed "My crops progress" and reads "Planting time. Plant by Sat 10/10." (`seasonOpenLine`, no more "52% passed"). Alerts: a hero with the answer (`alertsHeadline`: "2 dangers for your farm right now"), the purpose line and "Listen to all"; the "bell shows 9 unread" note and the "Advice" label are gone; each card shows when and where on one 14 px line with icons ("Until Monday · Your sector, Kinigi"); titles 19 px, actions 16 px, buttons 14 px.
- [x] Alerts, Advice and the season page made fuller and clearer — 17/12/2026. New shared `PageHero` (green band, photo, page name, the answer first, one purpose sentence, `HeroListenButton`). Alerts cards: photo of what the warning is about (`alertImage`: the crop, else farmland) with the urgency on it, title, when/where line, "What to do" numbered steps from `recommendedActions` (the separate action line is shown only when a warning has no steps, so nothing is said twice), Listen and Show me how. Advice: hero "3 things to do this week · From Claudine, your officer, for your farm in Kinigi." + Listen; photo cards with the urgency on the photo and a coloured top edge, most urgent first (`farmerAdvisoriesByUrgency`), bookmarks removed for farmers; lessons as big play cards; Coming up rows with a date block ("Today" when due today) and the crop, 3 shown + "See all N jobs". **My crops progress renamed "My season plan"** (sidebar, search, home card): hero "Planting time. Plant by Sat 10/10." with the Plant · Grow · Harvest steps (You are here) and this month's weather and job; "My crops" photo cards always visible (stage now, green progress bar to harvest, next stage, the officer's next job, all stages on tap, planting day button); Coming months; "Cooperative dates" as date-block cards. Month advice rewritten in plain words (no "top-dress with urea", "sporulation"), and September's line no longer contradicts the potato advice ("Spray potatoes today or Monday, not on Tuesday").
- [x] Phone views, hero photos, demo bar — 17/12/2026. The floating demo bar (roles · Desktop / M1 / M2 · Reset demo · Simulate timeout) shows for the farmer again. Every hero (farmer pages, Home, officer, cooperative, admin, researcher) now has its photo fill the whole card under a left-to-right green fade, instead of a photo panel on the right half with a visible seam. `MobileFrame` rebuilt to match the desktop farmer pages at phone size: bottom bar Home · Alerts · Advice · Season · (+) Report (24 px icons, 12 px labels, current tab highlighted); Home (full-photo hero with the to-do count, Listen and area word; What to do today photo cards; 3-day weather with 10 days on tap and a link to Risk forecast; My season plan line), Alerts (hero, photo cards with numbered steps, alert sheet with "I have seen this"), Advice (hero, Act this week rows, Coming up date blocks), Season (hero with Plant · Grow · Harvest, My crops with progress to harvest, coming months), Risk forecast (weather tiles incl. planting rains from `computeSeasonOnset`, your crops). The report sheet is the same three-step flow as desktop (`ReportFlow`, split out of `ReportObservationModal`, `narrow` for one column). M2 (advice detail): bigger text, the urgency on the photo, "Done" instead of the bookmark. Removed from the phone: the four number tiles, the rainfall chart, the sector ranking, the crop table, crop filter chips, three native `<select>`s and the fixed season-onset card.
- [x] Officer dashboard simplified — 17/12/2026. One question: "What needs me today?" Hero answers it ("Good afternoon, Claudine. 4 things need you today." = sectors under `LOW_RESPONSE_PCT` + reports to review), with the four number cards folded into one row of status pills (district risk · active warnings · sectors at Watch or above and their farmers · field reports in 7 days) and two buttons (Warnings, Risk forecast). "Who has seen the warnings": one card per active warning with the total confirmed and every sector's share (lowest first); sectors under 50% get a "Call N" button; "Remind all N who have not confirmed". This replaces "Needs your attention", "Warning delivery" and the table's Acknowledged % column, which said the same thing three times. "Reports to review": pest and disease first, flagged when under an active warning, 4 shown + "See all", one "Open the review page" button (replaces the full-width list and the KPI). "Sectors": only the sectors at Watch or above or under a warning, with warning names instead of counts, "Show all 15 sectors" on tap; the sector drawer is unchanged. The sidebar "N reports waiting" card is hidden on the dashboard and Observations and is green, not amber (rule 4).
- [x] Officer / researcher Risk forecast rebuilt around the officer's question, and the staff sidebar — 17/12/2026. Hero with the answer ("4 of 15 sectors reach Watch or above in the next 10 days. First: Busogo, Tue 29/09.", the rain rule in words, how many have no warning yet) + "Issue a warning" and Export CSV. New "Next 10 days, sector by sector" grid (`computeSectorDayGrid`: each sector's daily rain coloured by the officer's rain rule, highest risk and earliest first; Low sectors folded behind "Show the 11 sectors at Low"); each row shows "Warned" when an active weather warning covers it, else "Issue warning" (officer only; researchers see the peak level). Clicking a row selects the sector for "<sector> in detail": horizon tabs, dry spell, temperature and season onset cards, then the rain chart with its likely range and the accuracy note. Removed: the sector dropdown, the Excess rain and Rain total cards (the chart shows both) and the Sector risk ranking (the grid replaces it). The crop risk table stays. Sidebar (staff): the reminder cards at the bottom are gone; their counts are badges on the menu item they lead to (officer Observations = reports to review, admin Users & access = access requests). Officer menu in order of daily use (Dashboard, Warnings, Observations, Risk forecast, Messages, Weather data, Training, Reports); Settings sits apart at the bottom for every staff role. The researcher's "Prototype results" card and the cooperative card (which linked to a page the leader no longer has) are removed.
- [x] Officer Warnings page — 19/12/2026. Hero with the answer ("2 active warnings. 1,463 of 2,330 farmers confirmed (63%).") and what the forecast still needs ("Muhoza (Tue 29/09) reaches Watch in the forecast with no weather warning yet.", from `computeSectorDayGrid`), with "Issue warning for Muhoza" that opens the form with those sectors and the title pre-filled, and Export report. Tab "Thresholds & rules" renamed "Rules". Each active warning card: coloured left edge, what / where / when, the confirmed % with a bar and "Low in Busogo (41%)" on the right; "Steps sent to farmers" and "Crop advice (+ Add)" side by side; delivery by channel and by sector folded behind "Delivery details" (the dashboard already shows the per-sector picture); one action row: Remind N who have not confirmed · Delivery details · Edit · End warning (no longer red: red means Critical risk only).
- [x] Farmer navigation cut to four big items — 28/11/2026. Farmer sidebar is **Home · Alerts · Advice · Crop calendar**. **Crop calendar** is below **Advice**, not in `More`. `Report` is a permanent big button pinned to the bottom, `+` icon + `Report` + `Seen something in your field?`, opens the report modal. `More` (collapsible) holds **Risk forecast · Observations · Settings**. `My area` remains reachable from the home "See my area" link; not a sidebar entry. The farmer's corner card was removed. (Updated 29/11/2026: report at bottom + alignment; Crop calendar out of `More`.)
- [ ] Task 7 — Crop calendar gaps (Module 8)
- [ ] Task 8 — Fix-in-code-later list (`docs/fix-in-code-later.md`)
- [ ] Task 9 — Consistency pass across all roles + mobile (design self-check on every page)

---

## Task 1 — Cooperative leader part 2
Fixes on the cooperative dashboard:
- Remove the invented "reduces fungicide cost by 32%" claim. Use: "A shared spraying schedule
  means members don't spray before rain and the cooperative's sprayers are used in turn."
- ~~"Under active warnings" KPI value in text primary colour, not amber.~~ Done in Task A
  (the KPI and the hero are now computed from the warnings state).

Members & groups page — tabs Members · Groups · Performance · Directory
- Members: table of all 186 members (10/page): name, group, masked phone, role, crops,
  latest warning acknowledged (Yes/No neutral chip), last active, actions (Message, Change role,
  Remove with confirm). Roles: Leader (Aline Uwimana), Secretary, Treasurer, Group lead (one per
  group), Member (Jean-Baptiste = Member, Kinigi growers). Filters: group, role, "Not acknowledged
  latest warning"; search. [+ Add member]: search registered Musanze farmers → choose group.
  Not-acknowledged counts computed and equal to the dashboard group drawer.
- Groups: card per group (members, lead, active warnings, reports 7d, [Open]). Drawer: members,
  aggregated member field reports (counts by type + latest 3, same records the officer sees),
  [Message group]. [+ Create group]: name, lead, members.
- Performance (computed where possible): active members 30 days (141 of 186, 76%), average
  acknowledgement (164 of 268 deliveries, 61%), member reports this season (42), messages sent
  (from store). Line chart weekly active members W1 102 · W2 118 · W3 133 · W4 141.
  Acknowledgement by group bars ("Low response" chip under 50%).
- Directory (cooperatives in Musanze): Musanze Potato Growers Cooperative (186, "Your
  cooperative") · Kinigi Bean Farmers Union (124) · Busogo Maize Cooperative (97) · Muhoza
  Vegetable Growers (76) · Remera Wheat & Potato Cooperative (88) · Nyange Pyrethrum Growers (64).

Meetings page: month calendar (Sep/Oct 2026) with meetings, equipment bookings and crop windows
(spray window opens Tue 29/09 14:00) + upcoming list:
Thu 01/10 14:00 Blight plan for Season A · Kinigi sector office · Kinigi growers;
Mon 05/10 09:00 Seed orders for Season B · Cooperative store · All members;
Sat 10/10 08:30 Field day: recognising late blight · Member plot, Bisoke · All members.
[+ Schedule meeting]: title, date picker, time, place, groups, "Send SMS invitation" toggle.
Cross-role: meetings appear on Jean-Baptiste's Crop Calendar under "Cooperative events" (only
for groups he belongs to) and as a bell notification.

Training page — tabs Materials · Shared equipment
- Materials (note "Sample materials for the prototype"): Recognising late blight early (Audio,
  Kinyarwanda, 4 min) · Staking climbing beans (Video, Kinyarwanda, 6 min) · Clearing drainage
  channels on terraces (Guide, English, 3 pages) · Safe use of fungicides (Audio, Kinyarwanda,
  5 min). [Preview] and [Share with members] (composer prefilled). Thumbnails via media manifest.
- Shared equipment: Sprayer 1–3 with booking list; existing bookings start Tue 29/09 14:00.
  [+ Book] (equipment, date, slot, group/member); double booking blocked inline; bookings show
  on the Meetings calendar.
Reset demo removes demo-created meetings, groups, members, bookings.
Checks: Kinigi meeting reaches Jean-Baptiste, Busogo-only meeting does not; double booking blocked.

## Task 2 — Admin: shell, dashboard, Users & access
- Admin demo account: Grace Ingabire · grace.i@ihinga.demo · demo1234 (two-step code 246810).
  Add to sign-in demo accounts and floating switcher. Desktop only.
- Sidebar: Dashboard · Users & access · Security & audit · Data sources · Data processing ·
  Notifications · Reports (reuse officer reports, system-wide) · Settings.
- Dashboard: KPIs — users by role (computed), pending access requests (store `accessRequests`
  + 2 seeded), data sources healthy (4 of 5), last processing run; cards — pending approvals
  (approve/reject inline), data source health, latest 5 audit events.
- Users & access: user table (name, role, scope district/sector/cooperative, status, last
  sign-in, two-step on/off), filters, suspend/reactivate, change role, geographic scope editor;
  Access requests tab: approve/reject with reason. Cross-role: approving an officer/researcher/
  cooperative sign-up lets that account sign in (the "Waiting for approval" screen disappears).
  Permission matrix tab: roles × permissions checkboxes (view forecasts, issue warnings,
  verify reports, message members, manage users, export data…), save with confirm.
  Bulk import tab: upload CSV of cooperative members → preview table with validation errors →
  import valid rows.

## Task 3 — Admin: Security & audit
- Audit log built from REAL store events (sign-ins, warnings issued/ended, reports verified,
  messages sent, exports, role changes): time, user, role, action, target, filters by user/action/
  date, export CSV. User action timeline in a drawer per user.
- Login activity (successful/failed, device, location), anomaly alerts (e.g. 5 failed sign-ins).
- Farmer data access tracking (who opened which farmer's reports), export tracking.
- Security settings: two-step required for officers/admins, session timeouts (officer 15 min,
  farmer 60 min), password policy, data retention period, encryption status indicators
  ("Data encrypted at rest — simulated").

## Task 4 — Admin: Data sources + Data processing
- Data sources (each labelled "Simulated feed"): Weather station network, Satellite rainfall,
  Vegetation index, Seasonal forecast, Manual upload. Cards: status (Healthy/Delayed/Error,
  neutral chips + icon), last sync, records today, completeness %, refresh schedule.
  Connection wizard modal (type → endpoint → credentials masked → schedule → test → save).
  Missing-data alerts. Manual CSV upload with validation preview.
- Data processing: pipeline stages Ingest → Clean → Fill gaps → Check outliers → Aggregate
  (daily/dekadal/monthly) → Climate normals → Ready for forecast, with status per stage;
  schedule "every 6 hours" (matches the warning rules note); run history table; quality metrics;
  [Run now] / [Reprocess] with progress; settings (gap filling method, outlier threshold, spatial
  interpolation, aggregation). The 13 mm/day normal shown on rainfall charts comes from here.

## Task 5 — Admin: Notifications, SMS & voice
- Templates (warning, advisory, cooperative, meeting) in English + Kinyarwanda with 160-char
  counters; voice message settings.
- Message history: every message in the store (warnings + cooperative messages + meeting
  invitations) with delivery by channel; delivery analytics chart.
- Opt-outs: farmers who stopped SMS (cross-role: if Jean-Baptiste stops SMS in Settings, he
  appears here).
- Two-way SMS inbox: farmer replies ("1" = acknowledged) — explains how acknowledgements are
  recorded. Scheduled messages list. Broadcast composer (reuse).

## Task 6 — Researcher role
- Demo account: Dr. Diane Uwase · diane.u@ihinga.demo · demo1234. Desktop only.
- Sidebar: Risk Forecast (reuse) · Model performance · Field data · Reports (reuse, research
  report types) · Settings.
- Model performance: forecast vs observed rainfall chart, accuracy by horizon (10 days / month /
  season), warning hit rate (4 of 5 confirmed by reports), report-based validation
  (38 used, 33 matched, 87%), all labelled as prototype/simulated results.
- Field data: anonymised reports table + [Export CSV] (no farmer names).

## Task 7 — Crop calendar gaps
Crop selector, risk overlay on the calendar (warning windows), previous-season comparison row,
export/print (print stylesheet), "SMS reminders" toggle per activity, cooperative events
(from Task 1).
