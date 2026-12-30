import { Bell, Eye, FileDown, LogIn, Settings2, UserCheck } from 'lucide-react';
import type { AuditKind } from '../../data/musanzeData';

/** One icon per kind of event in the record (dashboard and Security & audit). */
export const AUDIT_KIND_ICON: Record<AuditKind, typeof Bell> = {
  sign_ins: LogIn,
  farmer_data: Eye,
  files: FileDown,
  warnings: Bell,
  people: UserCheck,
  system: Settings2,
};
