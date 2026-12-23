import React, { useState } from 'react';
import {
  LayoutDashboard,
  CloudRain,
  AlertTriangle,
  Sprout,
  CalendarDays,
  Eye,
  Settings,
  Leaf,
  FileText,
  Users,
  MessageSquare,
  GraduationCap,
  UserCog,
  ShieldCheck,
  Database,
  Workflow,
  BellRing,
  LineChart,
  Table2,
  CloudUpload,
  Plus,
  ChevronDown,
  MoreHorizontal,
} from 'lucide-react';
import { NavView, AppRole } from '../types';

interface SidebarProps {
  currentView: NavView;
  onSelectView: (view: NavView) => void;
  onOpenReportModal: () => void;
  role?: AppRole;
  reportsToReviewCount?: number;
  /** Cooperative members under an active warning (computed in App from the store). */
  coopMembersUnderWarning?: number;
  coopTotalMembers?: number;
  /** Access requests waiting for an administrator (computed in App). */
  pendingAccessRequests?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSelectView,
  onOpenReportModal,
  role = 'farmer',
  reportsToReviewCount = 3,
  coopMembersUnderWarning = 0,
  coopTotalMembers = 0,
  pendingAccessRequests = 0,
}) => {
  const isOfficer = role === 'officer';
  const isCoop = role === 'cooperative';
  const isAdmin = role === 'admin';
  const isResearcher = role === 'researcher';
  const isFarmer = !isOfficer && !isCoop && !isAdmin && !isResearcher;

  // Farmer home screen: Home · Alerts · Advice · Crop calendar, everything else under "More", Report at bottom.
  const farmerTopItems: { id: NavView; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'warnings', label: 'Alerts', icon: AlertTriangle },
    { id: 'recommendations', label: 'Advice', icon: Sprout },
    { id: 'calendar', label: 'My season plan', icon: CalendarDays },
  ];

  const farmerMoreItems: { id: NavView; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
    { id: 'forecast', label: 'Risk forecast', icon: CloudRain },
    { id: 'observations', label: 'Observations', icon: Eye },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  // Open "More" whenever the current page is one of its items (e.g. opened from a link elsewhere).
  const moreActive = farmerMoreItems.some((m) => m.id === currentView);
  const [moreOpen, setMoreOpen] = useState(moreActive);
  const [prevView, setPrevView] = useState(currentView);
  if (prevView !== currentView) {
    setPrevView(currentView);
    if (moreActive) setMoreOpen(true);
  }

  // Officer: daily work first (dashboard, warnings, reports to review, forecast, messages), then the rest
  const officerNavItems: { id: NavView; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'warnings', label: 'Warnings', icon: AlertTriangle },
    { id: 'observations', label: 'Observations', icon: Eye },
    { id: 'forecast', label: 'Risk forecast', icon: CloudRain },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'weather_data', label: 'Weather data', icon: CloudUpload },
    { id: 'training', label: 'Training', icon: GraduationCap },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const coopNavItems: { id: NavView; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'members', label: 'Members & groups', icon: Users },
    { id: 'meetings', label: 'Meetings', icon: CalendarDays },
    { id: 'training', label: 'Training', icon: GraduationCap },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const adminNavItems: { id: NavView; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'Users & access', icon: UserCog },
    { id: 'security', label: 'Security & audit', icon: ShieldCheck },
    { id: 'data_sources', label: 'Data sources', icon: Database },
    { id: 'processing', label: 'Data processing', icon: Workflow },
    { id: 'notifications', label: 'Notifications', icon: BellRing },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const researcherNavItems: { id: NavView; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'forecast', label: 'Risk forecast', icon: CloudRain },
    { id: 'model_performance', label: 'Model performance', icon: LineChart },
    { id: 'field_data', label: 'Field data', icon: Table2 },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  // Counts on the menu item they lead to (replaces the reminder cards at the bottom of the sidebar)
  const badgeFor = (id: NavView): number =>
    isOfficer && id === 'observations' ? reportsToReviewCount : isAdmin && id === 'users' ? pendingAccessRequests : 0;
  const settingsItem = { id: 'settings' as NavView, label: 'Settings', icon: Settings };

  const navItems = isOfficer
    ? officerNavItems
    : isCoop
    ? coopNavItems
    : isAdmin
    ? adminNavItems
    : isResearcher
    ? researcherNavItems
    : [];

  return (
    <aside aria-label="Menu" className="w-[220px] flex-shrink-0 h-screen sticky top-0 bg-[#F4F6EF] border-r border-[rgba(31,74,52,0.08)] flex flex-col justify-between p-3.5 select-none overflow-hidden">
      {/* Top Section */}
      <div className="flex flex-col min-h-0 flex-1">
        {/* Brand Header */}
        <div className="flex items-center gap-2.5 px-2.5 py-2 mb-3 flex-shrink-0">
          <div className="w-8 h-8 rounded-full bg-[#1F4A34] flex items-center justify-center text-white shadow-xs">
            <Leaf className="w-4 h-4 text-[#E4ECDB]" strokeWidth={2} />
          </div>
          <div className="flex flex-col">
            <span className="text-[14px] font-semibold text-[#17271D]">IHINGA AI</span>
            <span className="text-[10px] text-[#5B665E] font-medium tracking-normal -mt-0.5">
              {isOfficer
                ? 'Musanze officer desk'
                : isCoop
                ? 'Cooperative desk'
                : isAdmin
                ? 'Admin console'
                : isResearcher
                ? 'Research desk'
                : 'Rwanda farmer desk'}
            </span>
          </div>
        </div>

        {/* Navigation Items (Scrolls if needed so bottom card is always completely visible at 768px height) */}
        <nav aria-label="Main menu" className="space-y-1 overflow-y-auto flex-1 pr-1">
          {(isFarmer ? farmerTopItems : navItems.filter((i) => i.id !== 'settings')).map((item) => {
            const Icon = item.icon;
            // ONLY the current page's item shows the active pill. Never two.
            const isActive = currentView === item.id;
            const badge = badgeFor(item.id);
            return (
              <button
                key={item.id}
                onClick={() => onSelectView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2 text-[13px] font-medium rounded-full transition-all duration-150 text-left ${
                  isActive
                    ? 'bg-[#E4ECDB] text-[#17271D] shadow-xs font-semibold'
                    : 'text-[#5B665E] hover:text-[#17271D] hover:bg-[rgba(31,74,52,0.04)]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${isActive ? 'text-[#1F4A34]' : 'text-[#5B665E]'}`}
                  strokeWidth={1.5}
                />
                <span className="flex-1">{item.label}</span>
                {badge > 0 && (
                  <span
                    aria-label={`, ${badge} waiting`}
                    className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#1F4A34] text-white text-[11px] font-semibold flex items-center justify-center tabular-nums"
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}

          {isFarmer && (
            <>
              {/* More: risk forecast, observations, settings */}
              <button
                onClick={() => setMoreOpen((v) => !v)}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2 mt-2 text-[13px] rounded-full transition-all duration-150 text-left hover:bg-[rgba(31,74,52,0.04)] ${
                  moreActive ? 'text-[#17271D] font-semibold' : 'text-[#5B665E] font-medium hover:text-[#17271D]'
                }`}
                aria-expanded={moreOpen}
                aria-controls="farmer-more-items"
              >
                <span className="flex items-center gap-3">
                  <MoreHorizontal className="w-4 h-4" strokeWidth={1.5} />
                  <span>More</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-150 ${moreOpen ? 'rotate-180' : ''}`}
                  strokeWidth={1.5}
                />
              </button>

              {moreOpen && (
                <div id="farmer-more-items" className="ml-[19px] pl-2 border-l border-[rgba(31,74,52,0.12)] space-y-1 mt-1">
                  {farmerMoreItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentView === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => onSelectView(item.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`w-full flex items-center gap-3 px-3 py-2 text-[13px] font-medium rounded-full transition-all duration-150 text-left ${
                          isActive
                            ? 'bg-[#E4ECDB] text-[#17271D] shadow-xs font-semibold'
                            : 'text-[#5B665E] hover:text-[#17271D] hover:bg-[rgba(31,74,52,0.04)]'
                        }`}
                      >
                        <Icon
                          className={`w-4 h-4 ${isActive ? 'text-[#1F4A34]' : 'text-[#5B665E]'}`}
                          strokeWidth={1.5}
                        />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Big Report button; hidden on Observations, whose own hero button is the same action */}
              {currentView !== 'observations' && (
              <button
                onClick={onOpenReportModal}
                title="Seen something in your field?"
                className="w-full flex items-center gap-3 px-4 py-3 mt-auto rounded-[14px] bg-[#1F4A34] text-white text-left text-[13px] font-semibold hover:bg-[#2C6343] transition-all shadow-xs cursor-pointer active:scale-98"
              >
                <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center flex-shrink-0">
                  <Plus className="w-4 h-4" strokeWidth={2} />
                </span>
                <span className="flex flex-col min-w-0 leading-tight">
                  <span className="text-[13px] font-semibold">Report</span>
                  <span className="text-[10px] font-normal text-white/80 leading-snug">Seen something in your field?</span>
                </span>
              </button>
              )}
            </>
          )}
        </nav>
      </div>

      {/* Staff: Settings sits at the bottom, apart from the daily pages */}
      {!isFarmer && (
        <div className="flex-shrink-0 pt-3 border-t border-[rgba(31,74,52,0.08)]">
          {(() => {
            const Icon = settingsItem.icon;
            const isActive = currentView === 'settings';
            return (
              <button
                onClick={() => onSelectView('settings')}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2 text-[13px] font-medium rounded-full transition-all duration-150 text-left ${
                  isActive ? 'bg-[#E4ECDB] text-[#17271D] shadow-xs font-semibold' : 'text-[#5B665E] hover:text-[#17271D] hover:bg-[rgba(31,74,52,0.04)]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#1F4A34]' : 'text-[#5B665E]'}`} strokeWidth={1.5} />
                <span>Settings</span>
              </button>
            );
          })()}
        </div>
      )}
    </aside>
  );
};
