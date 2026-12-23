export const METRIKA_ID = 115433365;

export function trackGoal(goal, params = undefined) {
  try {
    if (typeof window !== 'undefined' && typeof window.ym === 'function') {
      if (params) window.ym(METRIKA_ID, 'reachGoal', goal, params);
      else window.ym(METRIKA_ID, 'reachGoal', goal);
    }
  } catch {
    // Safe no-op if analytics blocked by browser extensions
  }
}
