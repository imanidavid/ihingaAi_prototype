/** @jsxImportSource react */
// The presenter's demo bar stays in English
import React, { useEffect, useRef, useState } from 'react';
import { GripVertical, Monitor, Smartphone, Sprout, ShieldCheck, RotateCcw, Clock, Users, UserCog, FlaskConical } from 'lucide-react';
import { AppRole } from '../types';

export type PreviewMode = 'desktop' | 'mobile_m1' | 'mobile_m2';

/** Space kept between the bar and the edge of the window. */
const EDGE = 8;
/** A press that moves less than this is a click on a button, not a drag. */
const DRAG_START = 5;
const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] };

interface FloatingDeviceSwitcherProps {
  role?: AppRole;
  onRoleChange?: (role: AppRole) => void;
  previewMode: PreviewMode;
  onPreviewModeChange: (mode: PreviewMode) => void;
  hasUnsavedBar: boolean;
  onResetDemo?: () => void;
  onSimulateTimeout?: () => void;
}

export const FloatingDeviceSwitcher: React.FC<FloatingDeviceSwitcherProps> = ({
  role = 'farmer',
  onRoleChange = () => {},
  previewMode,
  onPreviewModeChange,
  hasUnsavedBar,
  onResetDemo,
  onSimulateTimeout,
}) => {
  const bar = useRef<HTMLElement>(null);
  // Where the presenter put the bar; null = its usual place, bottom centre
  const [place, setPlace] = useState<{ x: number; y: number } | null>(null);

  /** Put the bar there, but never outside the window. */
  const moveTo = (x: number, y: number) => {
    const el = bar.current;
    if (!el) return;
    const inside = (v: number, size: number, room: number) => Math.round(Math.max(EDGE, Math.min(v, room - size - EDGE)));
    setPlace({ x: inside(x, el.offsetWidth, window.innerWidth), y: inside(y, el.offsetHeight, window.innerHeight) });
  };

  // The window or the bar can change size (M1 and M2 only show for the farmer): keep all of it in sight
  const moved = place !== null;
  useEffect(() => {
    if (!moved || !bar.current) return;
    const keepInside = () => {
      const box = bar.current?.getBoundingClientRect();
      if (box) moveTo(box.left, box.top);
    };
    const sizes = new ResizeObserver(keepInside);
    sizes.observe(bar.current);
    window.addEventListener('resize', keepInside);
    return () => {
      sizes.disconnect();
      window.removeEventListener('resize', keepInside);
    };
  }, [moved]);

  const startPress = (e: React.PointerEvent<HTMLElement>) => {
    // A finger on the buttons scrolls the bar on a small screen, so touch drags by the handle only
    const onHandle = (e.target as HTMLElement).closest('[data-drag-handle]');
    if (e.button !== 0 || (e.pointerType === 'touch' && !onHandle)) return;
    const el = e.currentTarget;
    const from = el.getBoundingClientRect();
    const { clientX, clientY, pointerId } = e;
    let dragging = false;
    // Followed on the window: a quick pull leaves the bar before it starts to move
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      const dx = ev.clientX - clientX;
      const dy = ev.clientY - clientY;
      if (!dragging) {
        if (Math.hypot(dx, dy) < DRAG_START) return;
        dragging = true;
        // The bar now gets the pointer, so letting go over a button does not press it
        el.setPointerCapture(pointerId);
      }
      moveTo(from.left + dx, from.top + dy);
    };
    const end = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  };

  // The demo bar shows for every role (the farmer view needs it for Desktop / M1 / M2).
  return (
    <aside
      ref={bar}
      aria-label="Role and Viewport Switcher"
      onPointerDown={startPress}
      style={place ? { left: place.x, top: place.y } : undefined}
      className={`fixed w-max max-w-[calc(100vw-2rem)] overflow-x-auto z-40 select-none ${
        place ? '' : `left-1/2 -translate-x-1/2 transition-all duration-300 ${hasUnsavedBar ? 'bottom-20' : 'bottom-5'}`
      }`}
    >
      <div className="bg-[#FBFCF8]/95 backdrop-blur-md p-1 rounded-full border border-[rgba(31,74,52,0.15)] shadow-[0_4px_20px_rgba(31,74,52,0.15)] flex items-center gap-1.5 text-[11px] font-medium">
        <button
          type="button"
          data-drag-handle
          aria-label="Move this bar with the arrow keys"
          title="Drag to move. Double-click to put it back."
          onDoubleClick={() => setPlace(null)}
          onKeyDown={(e) => {
            const step = ARROWS[e.key];
            const box = bar.current?.getBoundingClientRect();
            if (!step || !box) return;
            e.preventDefault();
            moveTo(box.left + step[0], box.top + step[1]);
          }}
          className="pl-1.5 pr-0.5 py-1 rounded-full text-[#5B665E] hover:text-[#17271D] cursor-grab active:cursor-grabbing touch-none"
        >
          <GripVertical className="w-4 h-4" strokeWidth={1.75} />
        </button>

        {/* Role Switcher: [Farmer] [Cooperative] [Officer] [Admin] */}
        <div className="flex items-center gap-0.5 bg-[#F4F6EF] p-0.5 rounded-full border border-[rgba(31,74,52,0.08)]">
          <button
            onClick={() => onRoleChange('farmer')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-full transition-all cursor-pointer ${
              (role as AppRole) === 'farmer'
                ? 'bg-[#1F4A34] text-white shadow-xs font-semibold'
                : 'text-[#5B665E] hover:text-[#17271D]'
            }`}
            title="Farmer Dashboard"
          >
            <Sprout className="w-3 h-3" strokeWidth={1.75} />
            <span>Farmer</span>
          </button>
          <button
            onClick={() => onRoleChange('cooperative')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-full transition-all cursor-pointer ${
              role === 'cooperative'
                ? 'bg-[#1F4A34] text-white shadow-xs font-semibold'
                : 'text-[#5B665E] hover:text-[#17271D]'
            }`}
            title="Cooperative Dashboard (Desktop only)"
          >
            <Users className="w-3 h-3" strokeWidth={1.75} />
            <span>Cooperative</span>
          </button>
          <button
            onClick={() => onRoleChange('officer')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-full transition-all cursor-pointer ${
              role === 'officer'
                ? 'bg-[#1F4A34] text-white shadow-xs font-semibold'
                : 'text-[#5B665E] hover:text-[#17271D]'
            }`}
            title="Agricultural Officer Dashboard"
          >
            <ShieldCheck className="w-3 h-3" strokeWidth={1.75} />
            <span>Officer</span>
          </button>
          <button
            onClick={() => onRoleChange('admin')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-full transition-all cursor-pointer ${
              role === 'admin'
                ? 'bg-[#1F4A34] text-white shadow-xs font-semibold'
                : 'text-[#5B665E] hover:text-[#17271D]'
            }`}
            title="Administrator console (Desktop only)"
          >
            <UserCog className="w-3 h-3" strokeWidth={1.75} />
            <span>Admin</span>
          </button>
          <button
            onClick={() => onRoleChange('researcher')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-full transition-all cursor-pointer ${
              role === 'researcher'
                ? 'bg-[#1F4A34] text-white shadow-xs font-semibold'
                : 'text-[#5B665E] hover:text-[#17271D]'
            }`}
            title="Researcher desk (Desktop only)"
          >
            <FlaskConical className="w-3 h-3" strokeWidth={1.75} />
            <span>Researcher</span>
          </button>
        </div>

        {/* Vertical Divider */}
        <div className="w-[1px] h-4 bg-[rgba(31,74,52,0.15)]" />

        {/* Device Switcher (Desktop only in officer mode; Desktop, M1, M2 in farmer mode) */}
        <div className="flex items-center gap-0.5">
          <button
            onClick={() => onPreviewModeChange('desktop')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-full transition-all cursor-pointer ${
              previewMode === 'desktop'
                ? 'bg-[#1F4A34] text-white shadow-xs'
                : 'text-[#5B665E] hover:text-[#17271D]'
            }`}
            title="Full Desktop View"
          >
            <Monitor className="w-3 h-3" strokeWidth={1.5} />
            <span>Desktop</span>
          </button>

          {(role as AppRole) === 'farmer' && (
            <>
              <button
                onClick={() => onPreviewModeChange('mobile_m1')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                  previewMode === 'mobile_m1'
                    ? 'bg-[#1F4A34] text-white shadow-xs'
                    : 'text-[#5B665E] hover:text-[#17271D]'
                }`}
                title="Mobile M1 Frame"
              >
                <Smartphone className="w-3 h-3" strokeWidth={1.5} />
                <span>M1</span>
              </button>
              <button
                onClick={() => onPreviewModeChange('mobile_m2')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                  previewMode === 'mobile_m2'
                    ? 'bg-[#1F4A34] text-white shadow-xs'
                    : 'text-[#5B665E] hover:text-[#17271D]'
                }`}
                title="Mobile M2 Frame"
              >
                <Smartphone className="w-3 h-3" strokeWidth={1.5} />
                <span>M2</span>
              </button>
            </>
          )}
        </div>

        {/* Reset Demo button */}
        {onResetDemo && (
          <>
            <div className="w-[1px] h-4 bg-[rgba(31,74,52,0.15)]" />
            <button
              onClick={onResetDemo}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[#5B665E] hover:text-[#17271D] hover:bg-[#E4ECDB] transition-all cursor-pointer active:scale-98"
              title="Reset demo data to initial state"
            >
              <RotateCcw className="w-3 h-3 text-[#1F4A34]" strokeWidth={1.75} />
              <span>Reset demo</span>
            </button>
          </>
        )}

        {/* Simulate Timeout button */}
        {onSimulateTimeout && (
          <>
            <div className="w-[1px] h-4 bg-[rgba(31,74,52,0.15)]" />
            <button
              onClick={onSimulateTimeout}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[#5B665E] hover:text-[#17271D] hover:bg-[#E4ECDB] transition-all cursor-pointer active:scale-98"
              title="Simulate inactivity timeout"
            >
              <Clock className="w-3 h-3 text-[#1F4A34]" strokeWidth={1.75} />
              <span>Simulate timeout</span>
            </button>
          </>
        )}
      </div>
    </aside>
  );
};
