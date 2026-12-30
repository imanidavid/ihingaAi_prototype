import React from 'react';
import { AlertTriangle, Bug, CloudRain, FileText, Sprout } from 'lucide-react';
import { ReportItem } from '../types';

/** One icon per report type, the same on every staff page. */
export const REPORT_TYPE_ICON: Record<ReportItem['type'], React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  Rainfall: CloudRain,
  'Flood / damage': AlertTriangle,
  'Crop condition': Sprout,
  'Pest / disease': Bug,
  Other: FileText,
};
