/**
 * MOBILE-DESIGN — the phone's own components, added 2026-12-16 from the
 * owner's Insights redesign. Each shows only where a phone needs it (below
 * 641) and leaves the desktop components untouched. See redesign.md 3a for
 * the mobile rules they follow.
 */
export { FloatingTabBar, type MobileTab } from './FloatingTabBar';
export { MobileTopBar } from './MobileTopBar';
export { RailStrip } from './RailStrip';

/** The bottom padding a page needs above the floating tab bar: the bar's 64,
 *  its 16 off the bottom, and 24 of air, plus the safe area. */
export const MOBILE_TABBAR_CLEARANCE = 'max-[640px]:pb-[calc(104px+env(safe-area-inset-bottom))]';
