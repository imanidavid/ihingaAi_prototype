import type { PageHelpContent } from '../a11y';
import { RISK_LEVEL_MEANING } from '../../data/musanzeData';

/**
 * "How this page works" for every agricultural officer page (W3C COGA objective 7: provide help;
 * objective 3: explain the words used). Copy only — every number on the pages comes from the store.
 * Keep the same word for the same thing on every page: "confirmed" (a farmer pressed "I have seen
 * it"), "sector", "Watch / High / Critical", "rule".
 */

const LEVELS = [
  { term: 'Watch', meaning: RISK_LEVEL_MEANING.Watch },
  { term: 'High', meaning: RISK_LEVEL_MEANING.High },
  { term: 'Critical', meaning: RISK_LEVEL_MEANING.Critical },
];

const CONFIRMED = { term: 'Confirmed', meaning: 'The farmer pressed “I have seen it” on the warning.' };
const SECTOR = { term: 'Sector', meaning: 'One of the 15 areas of Musanze District.' };
const CLIMATE_RISK = {
  term: 'Climate risk',
  meaning: 'The higher of the rain forecast and any active weather warning. Pest warnings do not count.',
};
const MM = { term: 'mm', meaning: 'Millimetres of rain. 40 mm in a day is a lot of rain.' };

export const OFFICER_HELP = {
  dashboard: {
    purpose: 'This page shows what needs you today. Work from the top down.',
    steps: [
      'Read the first line: how many things need you.',
      'Under “Who has seen the warnings”, press Call or Remind for sectors with few confirmed.',
      'Open each report under “Reports to review”.',
      'Press a sector in the table to see its warnings and reports.',
    ],
    terms: [CONFIRMED, CLIMATE_RISK, SECTOR],
  },
  warnings: {
    purpose: 'Here you tell farmers what is coming and what to do, and follow who has seen it.',
    steps: [
      'Press “Issue warning”. The form has four short steps, with a preview before you send.',
      'In Active, see who confirmed each warning. Add crop advice or end the warning there.',
      'History shows whether past warnings were right.',
      'Rules sets the rain numbers that make IHINGA AI suggest a warning.',
    ],
    terms: [...LEVELS, CONFIRMED, { term: 'Rule', meaning: 'A number, like 40 mm of rain in 24 hours, that starts a level.' }],
  },
  observations: {
    purpose: 'Farmers send reports about rain, floods, crops and pests. You check if each one is right.',
    steps: [
      'Pick a report in the list. Its details open on the right.',
      'Read what the farmer wrote and whether it matches our weather data.',
      'Press Verify if it is right. To ask for more or reject it, first write a message.',
      'Changed your mind? Press Undo in the message that appears.',
    ],
    terms: [
      { term: 'Verified', meaning: 'You checked the report and it is right.' },
      { term: 'Needs more info', meaning: 'You asked the farmer for a photo or more details.' },
      { term: 'Rejected', meaning: 'The report was wrong or a copy. The farmer gets your reason.' },
    ],
  },
  forecast: {
    purpose: 'This page shows which sectors may get too much rain in the next days, and when.',
    steps: [
      'Read the first line: how many sectors reach Watch, and the first day.',
      'In the table, coloured days cross your rain rule. Press a sector to see it in detail below.',
      'Press “Issue warning” on a row that has no warning yet.',
    ],
    terms: [...LEVELS, MM, CLIMATE_RISK],
  },
  messages: {
    purpose: 'Send a short message to farmers in one or more sectors, and see messages sent before.',
    steps: [
      'Press “Message farmers”.',
      'Pick the sectors, write the message in Kinyarwanda and English, and pick how to send it.',
      'Check the preview, then press Send. You can undo for a few seconds.',
      'Press a sent message to see who received it.',
    ],
    terms: [
      { term: 'SMS', meaning: 'A text message on any phone. One SMS holds 160 letters.' },
      { term: 'Voice call', meaning: 'The message is read out by phone, for farmers who do not read.' },
      { term: 'Delivered', meaning: 'The phone network says the message reached the phone.' },
    ],
  },
  weather_data: {
    purpose: 'Add weather numbers from rain gauges and stations. Farmer weather and sector risk update at once.',
    steps: [
      'Choose a CSV file, or try the sample file first.',
      'Check the rows. Rows that need fixing are left out, with the reason.',
      'Press “Add readings” or “Replace forecast days”.',
      'The newest reading for a sector is the weather farmers there see.',
    ],
    terms: [
      MM,
      { term: 'CSV', meaning: 'A table saved as plain text, one row per line, values split by commas.' },
      { term: 'Station', meaning: 'A place with a rain gauge or weather sensors.' },
    ],
  },
  training: {
    purpose: 'Write short lessons for farmers. Cooperative leaders share them with their groups.',
    steps: [
      'Press “Add lesson”.',
      'Give it a title, a one-line summary and steps, one per line.',
      'Save it. Cooperative leaders can then send it to their groups.',
    ],
    terms: [{ term: 'Format', meaning: 'Guide (to read), audio (to listen) or video (to watch).' }],
  },
  reports: {
    purpose: 'Make a report about the district to read, download or send to others.',
    steps: [
      'Overview shows this season at a glance.',
      'Press “New report”, pick a type and a period, then create it.',
      'Report library keeps every report. Download it, or send it to people.',
      'Scheduled makes the same report again every week or month.',
    ],
    terms: [
      { term: 'PDF', meaning: 'A file that looks the same on every computer, ready to print.' },
      { term: 'CSV', meaning: 'A table you can open in a spreadsheet.' },
      { term: 'Season A', meaning: 'The first growing season of the farming year, now under way.' },
    ],
  },
  settings: {
    purpose: 'Change your details, how IHINGA AI messages you, your password and how the screen looks.',
    steps: [
      'Change what you need. A bar at the bottom appears.',
      'Press “Save changes” in that bar, or “Discard” to go back.',
      'Display options change at once and only on this computer.',
    ],
  },
} satisfies Record<string, PageHelpContent>;
