// Questions and answers for the FAQ page (src/components/landing/FaqPage.tsx) and the short FAQ
// teaser on the landing page. Plain words for farmers first. Facts that exist in the app come from
// src/data/ so the page never disagrees with the prototype.
import type { RiskLevel } from '../../types';
import { FORECAST_RISK_DAYS, REPORT_TYPES, RISK_LEVEL_MEANING } from '../../data/musanzeData';
import { MUSANZE_SECTORS } from '../../data/rwandaAdminData';

export interface FaqQuestion {
  id: string;
  question: string;
  /** One or more short paragraphs. */
  answer: string[];
  /** Optional short list shown under the answer. */
  points?: string[];
  /** Show the four risk levels with their colours under the answer. */
  showRiskLevels?: boolean;
}

export interface FaqTopic {
  id: string;
  title: string;
  /** One line under the topic title. */
  summary: string;
  questions: FaqQuestion[];
}

const SECTOR_COUNT = MUSANZE_SECTORS.length;
const REPORT_TYPE_LIST = REPORT_TYPES.filter((type) => type !== 'Other')
  .map((type) => type.toLowerCase())
  .join(', ');

export const RISK_LEVELS: RiskLevel[] = ['Low', 'Watch', 'High', 'Critical'];
export { RISK_LEVEL_MEANING };

export const FAQ_TOPICS: FaqTopic[] = [
  {
    id: 'getting-started',
    title: 'Getting started',
    summary: 'Who IHINGA AI is for, and how to join.',
    questions: [
      {
        id: 'who-for',
        question: 'Who is IHINGA AI for?',
        answer: [
          `Smallholder farmers in Musanze District, and the people who help them: cooperative leaders, agricultural officers and researchers. It covers all ${SECTOR_COUNT} sectors of Musanze.`,
        ],
      },
      {
        id: 'how-join',
        question: 'How do I join?',
        answer: [
          'If you are a farmer, tap Sign up. You give your name, phone number, sector, cell and crops. Then you get a code to check your phone.',
          'Cooperative leaders, officers and researchers do not sign up. The administrator adds them and sends an invitation.',
        ],
      },
      {
        id: 'smartphone-needed',
        question: 'Do I need a smartphone or internet?',
        answer: [
          'No. Warnings and advice come by SMS, so any phone works. You do not need internet for the messages.',
          'With a smartphone you can also open the app to see the map, the 10-day weather and your crop plan.',
        ],
      },
      {
        id: 'languages',
        question: 'Which languages can I use?',
        answer: [
          'Kinyarwanda and English. You choose one in your settings, and the app and your messages use it.',
        ],
      },
      {
        id: 'cost',
        question: 'Does it cost anything?',
        answer: [
          'No. This is a student project prototype, and it is free. Nothing is for sale.',
          'The plans and prices on the home page are only examples for the project report.',
        ],
      },
    ],
  },
  {
    id: 'warnings',
    title: 'Warnings and advice',
    summary: 'What a warning means and what to do.',
    questions: [
      {
        id: 'how-warned',
        question: 'How will I get a warning?',
        answer: [
          'Your agricultural officer sends it when heavy rain, a dry spell, heat or a crop disease is coming to your sector. It comes by SMS, and you also see it in the app.',
          'You only get warnings for your own sector and your own crops.',
        ],
      },
      {
        id: 'risk-levels',
        question: 'What do Low, Watch, High and Critical mean?',
        answer: ['Every warning has one of four levels. The colour tells you how serious it is.'],
        showRiskLevels: true,
      },
      {
        id: 'what-to-do',
        question: 'What should I do when a warning comes?',
        answer: ['Read the advice that comes with it. It tells you what to do and when.'],
        points: [
          'Do what the advice says, for example wait before you spray.',
          'Tap "I have seen this" so your officer and cooperative know you got it.',
          'Tell your neighbours who did not get the message.',
        ],
      },
      {
        id: 'who-writes-advice',
        question: 'Who writes the advice for my crops?',
        answer: [
          'Your agricultural officer. They write clear steps for each warning: when to plant, when to spray, when to harvest. You only see advice for the crops you grow.',
        ],
      },
      {
        id: 'stop-sms',
        question: 'Can I stop the SMS messages?',
        answer: [
          'Yes. Open Settings and tap "Stop all SMS" under Warnings and advice. You will still see warnings in the app, and you can turn SMS back on at any time.',
        ],
      },
    ],
  },
  {
    id: 'forecasts',
    title: 'Weather and forecasts',
    summary: 'Where the forecast comes from and how good it is.',
    questions: [
      {
        id: 'how-far-ahead',
        question: 'How far ahead can IHINGA AI see?',
        answer: [
          `${FORECAST_RISK_DAYS} days. For each of the ${SECTOR_COUNT} sectors you see the rain and the day's high and low for each of the next ${FORECAST_RISK_DAYS} days.`,
        ],
      },
      {
        id: 'data-sources',
        question: 'Where does the weather data come from?',
        answer: [
          'The model is designed to learn from weather station records, satellite rain and crop greenness, and crop calendars. Officers can also upload readings from local rain gauges.',
          'In this prototype all of this data is simulated. Naming a data source does not mean its owner supports IHINGA AI.',
        ],
      },
      {
        id: 'how-risk-decided',
        question: 'How does it decide the risk level?',
        answer: [
          'It compares the rain and heat in the forecast with the limits your agricultural officer sets. For example, a lot of rain in 24 hours raises the level to Watch, High or Critical.',
          "Your sector's level is the highest of its forecast and any active weather warning.",
        ],
      },
      {
        id: 'accuracy',
        question: 'How do I know the forecast is right?',
        answer: [
          'IHINGA AI checks itself. It compares past forecasts with the rain that really fell, and counts how many warnings really happened. Researchers see these results on the model performance page.',
          'Reports from farmers also help: when farmers report heavy rain, the system checks whether the forecast agreed. In this prototype these results come from simulated data.',
        ],
      },
    ],
  },
  {
    id: 'reports',
    title: 'Your farm reports',
    summary: 'Telling us what you see on your farm.',
    questions: [
      {
        id: 'what-report',
        question: 'What can I report?',
        answer: [
          `What you see on your farm: ${REPORT_TYPE_LIST}. If it is something else, choose "Other" and say it in your own words. You can add a photo.`,
        ],
      },
      {
        id: 'who-sees-reports',
        question: 'Who sees my reports?',
        answer: [
          'Your agricultural officer checks each report. Your cooperative leader sees reports from members. Researchers only see reports without names.',
        ],
      },
      {
        id: 'why-report',
        question: 'Why should I send reports?',
        answer: [
          'Your report shows what is really happening in your sector. It helps your officer act faster, and it helps check that the forecasts are right. On your Observations page you can see your own reports and how many were used.',
        ],
      },
    ],
  },
  {
    id: 'cooperatives',
    title: 'Cooperatives and officers',
    summary: 'How leaders and officers use IHINGA AI.',
    questions: [
      {
        id: 'cooperative-use',
        question: 'How does my cooperative use IHINGA AI?',
        answer: ['Your cooperative leader sees which members have not seen a warning yet, so no one is left out.'],
        points: [
          'Remind members, or note that they were told in person.',
          'Share lessons from the agricultural officer with each group.',
          'Plan meetings and book shared equipment such as sprayers.',
        ],
      },
      {
        id: 'join-cooperative',
        question: 'How do I join my cooperative on IHINGA AI?',
        answer: [
          'Choose your cooperative when you sign up, or later in Settings. Your cooperative leader accepts you and puts you in the group for your sector.',
        ],
      },
      {
        id: 'officer-role',
        question: 'What does the agricultural officer do?',
        answer: [
          'The officer sends warnings, writes crop advice, checks farmer reports and uploads local weather readings. They also see which farmers have seen each warning, and can call or remind them.',
        ],
      },
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy and the prototype',
    summary: 'Your data, and what is real today.',
    questions: [
      {
        id: 'pilot-status',
        question: 'Is IHINGA AI live?',
        answer: [
          'Not yet. IHINGA AI is a final-year student project. It is a prototype with simulated data, built to show how the system would work.',
          'It is not run or endorsed by the Government of Rwanda, RAB, Meteo Rwanda or MINAGRI.',
        ],
      },
      {
        id: 'data-security',
        question: 'Is my data safe?',
        answer: ['This prototype keeps nothing. There is no server, and everything resets when you close it. The design protects data like this:'],
        points: [
          'Each person sees only what their role needs. A farmer sees their own farm.',
          'Phone numbers and emails are partly hidden on staff screens.',
          'Every important action is written in a log the administrator can check.',
          'Officers and administrators need a second code to sign in.',
        ],
      },
      {
        id: 'who-sees-phone',
        question: 'Who can see my phone number?',
        answer: [
          'Your agricultural officer and your cooperative leader, so they can reach you about warnings. The administrator manages accounts. Researchers never see names or phone numbers.',
        ],
      },
    ],
  },
];

/** The questions shown on the landing page teaser (they open the FAQ page at that answer). */
export const FAQ_TEASER_IDS = ['smartphone-needed', 'risk-levels', 'pilot-status'];

export function findFaqQuestion(id: string): FaqQuestion | undefined {
  for (const topic of FAQ_TOPICS) {
    const found = topic.questions.find((q) => q.id === id);
    if (found) return found;
  }
  return undefined;
}
