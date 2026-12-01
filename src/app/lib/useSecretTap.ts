import { useCallback } from "react";

// Kept at module level (not in React state) so the count survives page
// navigations. The logo is a link, so the first click may load a different
// page, and a normal per-component counter would reset there.
let tapTimes: number[] = [];

/**
 * Returns a function to call on every click of the logo. After `taps` clicks
 * within `windowMs` milliseconds it runs `onTrigger` and returns true, so the
 * caller can cancel the link's normal navigation. Otherwise it returns false.
 */
export function useSecretTap(
  onTrigger: () => void,
  taps = 5,
  windowMs = 3000,
) {
  return useCallback((): boolean => {
    const now = Date.now();

    // Keep only recent taps, then add this one.
    tapTimes = [...tapTimes.filter((time) => now - time < windowMs), now];

    if (tapTimes.length >= taps) {
      tapTimes = [];
      onTrigger();
      return true;
    }
    return false;
  }, [onTrigger, taps, windowMs]);
}