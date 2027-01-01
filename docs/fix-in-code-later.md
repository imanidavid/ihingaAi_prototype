# Fix in code later (small fixes, no redesign)

- [ ] A newly signed-up farmer still sees "Jean-Baptiste" on the dashboard — use the signed-in account's name and sector.
- [ ] Mobile Forecast "This month": peak label shows "300 mm total" — should be "Peak 48 mm" (total stays in the chip).
- [x] Warning drawer: confirm [Acknowledge warning] changes state to "Acknowledged ✓" and updates counts.
- [ ] Kinyarwanda strings in `src/translations/` (sign-in strings and about 2,950 texts in `rw/`) are a first draft: to be read and corrected by the owner (native speaker). Start with `farmer.ts` and `data.ts`, which farmers read.
- [ ] Still English when Kinyarwanda is chosen: the landing page and FAQ, CSV and Excel files, and field report descriptions (shown as the farmer wrote them).
- [ ] Kinyarwanda has no Listen button on devices without a Kinyarwanda voice (most of them): needs recordings by a Kinyarwanda speaker for the farmer pages (Module 10, "voice message support for illiterate farmers").
- [ ] Demo bar: going from M1 straight to M2 stays on the phone Home; the switch above the phone works.
- [ ] Messages: nobody answers by themselves in the demo (switch role or open a second tab); the administrator still writes with the old form (`MessageComposerModal`); no sample voice message (needs a recording).
- [ ] Farmer Settings accepts a farm size of 0 ha (a farmer who signed up with Google starts at 0); ask for a size above 0 or allow "Not sure".
- [ ] Verify all cell names per sector against the official administrative list.

Found during Task A (07/10/2026):
- [ ] Rainfall normal: 13 mm/day × 30 = 390 mm, yet the 300 mm month is labelled "above normal"; the season chart's normal is 65 mm/month. Decide the real normals (values now live only in `musanzeData.ts`).
- [ ] Heavy Rain Influx `issuedAt` is `28/09 13:40` in `INITIAL_WARNINGS`; the UI and key data say 13:35.
- [ ] Officer dashboard "Active warnings" KPI subtitle is fixed text ("Rain influx & Late blight"); it does not change when a warning is issued or ended.
- [ ] Farmer dashboard: "2 active" chip and "2 require action" text use risk colours for counts (rule 4). Title Case KPI/section labels ("Current Risk Level", "Crop Advisories", "Rwanda Risk Map") — Task 9 sweep.
- [x] Farmer bell filters cooperative messages with a hard-coded `'kinigi'` (`App.tsx`) — fixed in Task 1 (`messageReachesMember` with his member record).
- [ ] Two sector→cell lists disagree: `MUSANZE_SECTORS_CELLS` (`musanzeData.ts`, used by Settings) and the list in `rwandaAdminData.ts` (used by sign-up). Merge when verifying cell names.
- [x] Cooperative group drawer: named "not acknowledged" members were seeded names — fixed in Task 1 (names come from the member records).

Found during Task 1 (08/10/2026):
- [x] Farmer warning drawer [Acknowledge warning] is local state only; it does not set `acknowledged` on Jean-Baptiste's member record, so cooperative acknowledgement counts do not move. Wire it when fixing the acknowledgement item above.
- [ ] Meeting SMS invitations are a flag on the meeting (`smsInvite`): Notifications lists them with the number invited, but when they were sent and whether they arrived is not recorded.
- [x] `farmerMyReports` matched reports on the full name, so officer feedback never reached the farmer bell — fixed (matches `reportNameOf()` + sector).
- [ ] The Sep/Oct calendar shows sprayer bookings from Tue 29/09; booking slots before the spray window opens (Tue 14:00) only show a note, they are not blocked.

Found during Task 2 (08/10/2026):
- [ ] An approved second officer (e.g. Esther) lands on the officer dashboard that greets "Claudine" (`OFFICER_DATA.profile`); the topbar already uses the signed-in account. Same for a second cooperative leader, who sees Aline's cooperative.
- [x] ~~Settings shows Jean-Baptiste's farmer profile for every role.~~ Staff have their own page (30/12/2026).
- [ ] Saved permissions (`rolePermissions`) are recorded and audited but not enforced in the UI yet (e.g. hiding "Issue warning" when an officer loses it). Decide in Task 3.
- [ ] The floating role switcher signs in as the demo account without updating "Last sign-in", the audit log or login activity (only the real sign-in form does). Intentional so demo shortcuts don't flood the log.
- [ ] Imported farmers get `farmSizeHa: 0` (the CSV has no farm size column).

Found during Tasks 3–5 (08/10/2026):
- [ ] SMS inbox replies are seeded and read-only; a "1" reply does not yet set `acknowledged` on the member record (same gap as the farmer drawer's Acknowledge button).
- [ ] Data processing runs are simulated: "Update now" walks the steps and records an update, but does not change forecast numbers (the page says so). The data rules only change how many readings are set aside and the label of the totals. The climate normal shown (13 mm/day) is still the undecided value.
- [ ] Message templates are stored and editable but the composers don't use them yet.
- [ ] Data retention is recorded only (no data is deleted). The password rules now apply in staff Settings (30/12/2026), but not yet in sign-up, invitations, "Forgot password" or the farmer's Settings.
- [ ] Farmer Settings: "Change password" and "Sign out on your other phones" only show a message; nothing is saved. Reuse the staff password check.

Found during Task 6 (08/10/2026):
- [ ] Report-based validation is computed from the store: weather reports (rainfall, flood/damage) that reached an officer = 34, matched 33 (97%). The task spec said 38 / 33 / 87%; the seeded reports don't support that. Decide whether to change the seed data or keep the computed figure.
- [ ] Month and season accuracy (72%, 64%) are labelled "Illustrative" — the prototype holds no past seasons. Forecast vs observed covers Kinigi only (simulated gauge).
- [ ] A warning issued during the demo counts as "Not confirmed" in the hit rate until reports confirm it (no flow sets `confirmedByReports` yet).

Farmer dashboard — sources still missing (08/10/2026):
- [x] ~~Map: soil saturation (78%) and the other 29 districts are seeded values.~~ The map now shows only Musanze's 15 sectors, all computed (09/10/2026). `RWANDA_DISTRICTS` remains only for the sign-up district list.
- [ ] Map: the sector boundaries are the 2012 geoBoundaries release (Open Data Rwanda); only the Musanze sector names are used, simplified to ~20 m.
- [x] ~~Risk forecast horizon cards typed.~~ Cards are computed per sector by `computeHazardCards` (13/10/2026). The season chart's monthly totals still come from `FORECAST_HORIZONS`.
- [ ] Dry spell, temperature and late blight rules now have numbers and drive the crop risk matrix, but not the sector forecast risk (only rain does). Humidity per forecast day is the same template for every sector, and the temperature "normal" is the sector's 30-day average high (simulated).
- [x] ~~Forecast temperature per day reused the seeded template series.~~ `rainForecasts` now holds day high/low per sector and the forecast upload can replace them (10/10/2026). Humidity per forecast day is still the seeded template (not shown on the farmer card).
- [ ] Mobile frames (M1/M2) still show the old rain-only "Rainfall Outlook" card with its "vs normal" figures; move them to the weather forecast card layout in Task 9.
- [x] Officer dashboard sector table: farmers and reports columns still came from `OFFICER_DATA` — fixed (sector register + reports store).
- [ ] Greeting is always "Good afternoon" (NOW is 14:00).
- [ ] ~~Rainfall chart peak dot~~ (fixed 10/10/2026: the forecast card colours a day only by the level its rain reaches) and the "require action" KPI text use orange regardless of level (rule 4) — Task 9.
- [x] ~~Seasonal calendar card unchanged.~~ Window and phase status, progress and the footer are computed from NOW and the farmer's crop phases (12/10/2026).
- [ ] Crop calendar month cards (`MUSANZE_SEASON_CALENDAR_MONTHS`: activity, crops, moisture, advice) are still typed text; build them from the crop growth model, `rainForecasts` and plan-ahead items in Task 7.


Officer dashboard computed (09/10/2026):
- [ ] Officer bell count is still `OFFICER_DATA.profile.bellCount` (3); compute it from reports under review and attention items.
- [x] ~~Risk forecast page, officer cell drawer: hard-coded growers and acknowledgement.~~ The drawer now reads the crop risk model cell and the linked warning's delivery totals (12/10/2026).
- [x] ~~Reports page engagement figures and "196 reports this season" have no source in the store.~~ Removed 25/12/2026.
- [ ] Reports keep their days and sectors, not a frozen copy: a sent report opened later shows today's risk, rain and confirmations (the page says so). "Sent by themselves" schedules are saved, but nothing is really sent.
- [ ] The SMS "1" reply does not move `acknowledged` on a delivery record yet (the farmer's Acknowledge button does). Wire both to `warningDeliveries` with the member-record fix above.
- [ ] The issue-warning form keeps the last sectors and risk type between opens; reset it on open.
- [ ] Sector register changes only affect warnings issued afterwards (delivery records keep what was sent). Intentional.
- [ ] One field report was dated 20/09 although every report is meant to be within the last 7 days (21–28/09); moved to 21/09 so the computed count stays 52.

Found with the timeframe picker (11/10/2026):
- [ ] Crop advice "When" (officer) is still free text ("Before Tue 14:00") — a single deadline, not a range. Could become a date + time pill.
- [ ] Scheduled report frequency ("Every Monday 07:00") is still free text — a recurrence, not a range.
- [x] The two active seeded warnings have `startsAt`/`endsAt` now (01/01/2027); ended ones still have text only.

Farmer observations (12/10/2026):
- [ ] Mobile report sheet: "Use my location" and its default sector/cell are still Kinigi · Bisoke (desktop modal now uses the farmer's own sector and cell).
- [ ] A report's "matched the forecast" flag (`isConsistent`) is seeded; new reports never get one, so they count as used but not matched.

Settings and report types (13/10/2026):
- [x] ~~Settings for other roles read the farmer's details.~~ Settings now shows the signed-in account and saves to `accounts` (13/10/2026). The message switches for staff were removed 30/12/2026 (nothing used them).
- [ ] Added crops (e.g. Sorghum) have no crop growth model or risk-matrix profile, so Crop phases shows "No growth model" for them.

Cooperative (13/10/2026):
- [ ] "Told in person" counts in the cooperative's acknowledgement but not in the officer's delivery totals (`warningDeliveries`); decide whether the officer should see it too.
- [ ] A farmer who switches cooperative in Settings keeps their old member record until the old leader removes them.
- [ ] The cooperative has groups for Kinigi, Busogo and Muhoza only; a farmer from another sector (e.g. Nyange) must be placed by hand or the leader creates a group.
- [ ] Join requests only reach Aline's cooperative; other cooperatives in `COOPERATIVE_OPTIONS` have no leader account in the demo.

Training (13/10/2026):
- [ ] Lessons are not shown in the mobile frames (M1/M2) yet; the desktop farmer sees them in Recommendations and the bell.
- [ ] Audio and video lessons have no recording; the steps are shown as the script (planned media in the manifest for the four seeded lessons only).

Risk forecast (17/12/2026):
- [ ] `RiskForecastView` is no longer shown to farmers (`FarmerRiskForecastView` is); its `userSector` and farmer "why" panel branches are now unused and can be removed.
- [x] The phone's forecast matches `FarmerRiskForecastView` (17/12/2026).
- [x] The phone forecast uses `computeSeasonOnset` now (17/12/2026); `FORECAST_HORIZONS.*.cards.seasonOnset` is no longer shown anywhere and can be deleted.
- [ ] The usual onset date is the planting window start (15/09); replace it with a station climatology date if one is added to the data.

Home and Alerts (17/12/2026):
- [ ] The bell badge counts every unread notification (alerts, messages, meetings, lessons, report updates), so it can show more than the active alerts on Alerts. The explaining note on Alerts was removed; consider a bell label such as "9 new" or splitting alerts from other news.
- [ ] `PageHero` is used by Advice and My season plan; Risk forecast, Observations and Alerts still carry their own copy of the same hero markup. Switch them to `PageHero` in the consistency pass.
- [ ] The Heavy Rain warning lists Climbing Beans among its crops, so its Alerts photo is the bean field; give weather warnings a rain photo when one is added to the media manifest.
- [ ] On a screen under ~1000 px tall the phone frame (844 px) runs under the floating demo bar until the page is scrolled; consider scaling the frame to the window height.
- [ ] The phone cannot change planting days ("Add your planting day on the computer"); add the date picker sheet if the phone demo needs it.

Officer dashboard (17/12/2026):
- [x] "Call N" and "Remind all" only show a toast; they do not record a reminder in `warningDeliveries` or the audit log yet.
- [x] The cooperative leader's sidebar card (linked to a missing page) is removed (17/12/2026).
- [ ] Risk forecast "Issue warning" opens the Warnings page without pre-filling; the Warnings hero's "Issue warning for <sectors>" does pre-fill (19/12/2026). Pass the clicked row's sector from Risk forecast too.
- [ ] `Sidebar` still receives `coopMembersUnderWarning` / `coopTotalMembers`, now unused; remove the props from App.

Officer Observations (25/12/2026):
- [ ] Task 6 notes still quote report-based validation as "38 used, 33 matched, 87%"; `computeReportValidation` on the seed gives 33 of 34 (97%). Decide whether the seed should be changed to match the earlier figures, or update the notes.

Found during the admin dashboard (30/12/2026):
- [ ] The administrator's bell lists only access requests; the dashboard also counts sign-in alerts and late data sources (bell 2, dashboard 4).
- [ ] Observations › To review shows the first report without the officer tapping it; that view is not recorded as "Opened farmer report" (only a tap, Verify or Ask for more is).
- [ ] On a phone-width browser (375 px) the desktop sidebar stays full width, so every page of the desktop shell is squeezed to about 155 px and scrolls sideways. Staff roles are specified as desktop; farmers have the phone view. A menu button that hides the sidebar on small screens would fix all roles at once.
- [ ] SMS templates and call settings (Notifications › Wording and calls) are saved only: the warning form and the message composer do not use them yet. The page says so.
- [ ] A new farmer question by SMS shows on the officer's Messages page but not in the officer's bell or dashboard.

Researcher (30/12/2026):
- [ ] The forecast check covers one day ahead only (`FORECAST_VS_OBSERVED`, Kinigi gauge, 14 days). To say how good the 10-day forecast is, the seed needs forecasts made 2 to 10 days before each day.
- [ ] The officer's Observations page counts 52 reports in 7 days, including one that never left the farmer's phone (status "Not sent"); the researcher pages count the 51 received. Decide which number is the key figure, then use `isReportReceived` everywhere.

Warnings (30/12/2026):
- [x] A farmer's "I have seen this" / "Acknowledge warning" (`MobileFrame`, `DetailDrawer`) is kept on that screen only: it changes neither `coopMembers.acknowledged` nor `warningDeliveries`, so the leader's and the officer's counts do not move.
- [ ] Late blight spraying advice contradicts itself. The warning and the potato advice say "Spray today or Monday" while NOW is Monday; the officer's message says not to spray until the rain passes, and the spray window opens Tue 14:00. Needs one decision, then the same words everywhere (`musanzeData.ts`).

My season plan calendar (01/01/2027):
- [ ] The phone shows the calendar list and reminders, but own jobs, last season and printing are on the computer only.
- [ ] Reminders are not really sent (backend); the admin's "Going out next" lists those of the demo farmer only.
- [ ] Last season (`INITIAL_PAST_SEASONS`) is sample data for Jean-Baptiste; it compares dates only, not rain or harvest size.
- [ ] Kinyarwanda: the crop stage "Coming up" (sprouting) shares its key with the heading "Coming up", so beans and maize read "Ibiri imbere". Rename the stage, e.g. "Sprouting".
- [ ] Month cards (`MUSANZE_SEASON_CALENDAR_MONTHS`) are still typed text.

## Warning and advice buttons (01/01/2027)
- [ ] Reminders, calls and shared advice are recorded and shown in the app, but nothing is really sent (backend).
- [ ] A warning can be reminded once, and a sector called once; there is no second reminder.
- [ ] The potato advice says "Spray today or Monday" while today is Monday; settle the wording with the officer's news of 26/09.
