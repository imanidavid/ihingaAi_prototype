// Every Kinyarwanda text, one file per part of the app. Draft: to be read by a Kinyarwanda speaker.
import { shell } from './shell';
import { farmer } from './farmer';
import { cooperative } from './cooperative';
import { officer } from './officer';
import { staff } from './staff';
import { data } from './data';
import { words } from './words';
import { chat } from './chat';

export const RW: Record<string, string> = { ...shell, ...farmer, ...cooperative, ...officer, ...staff, ...chat, ...data, ...words };
