// Live CRDG blimp status.
//
// Ported from the deterministic "reed timer" (https://devx6thello.github.io/): the
// blimp schedule is fixed and computed purely from the clock, so no network calls are
// needed. The game clock is treated as a fixed UTC-4 offset, matching the reference
// timer exactly (it does not adjust for US daylight-saving transitions). If you later
// want true DST-aware US Eastern time, swap the offset handling for an
// "America/New_York" Intl conversion.

export const EDT_OFFSET_MINUTES = -4 * 60;

export const WINDOWS = [
  { label: "Blimp 1", start: "02:00", end: "02:45" },
  { label: "Blimp 2", start: "07:10", end: "08:45" },
  { label: "Blimp 3", start: "14:00", end: "14:15" },
  { label: "Blimp 4", start: "19:10", end: "20:45" },
];

function timeToMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

// Current wall-clock time on the game's fixed UTC-4 clock.
function getEdtNow(date) {
  const edtDate = new Date(date.getTime() + EDT_OFFSET_MINUTES * 60000);
  return {
    year: edtDate.getUTCFullYear(),
    month: edtDate.getUTCMonth(),
    day: edtDate.getUTCDate(),
    minuteOfDay: edtDate.getUTCHours() * 60 + edtDate.getUTCMinutes(),
  };
}

// Convert an EDT wall-clock time (+ optional whole-day offset) back to a real instant.
function edtTimeToMs(edt, minuteOfDay, dayOffset) {
  const hour = Math.floor(minuteOfDay / 60);
  const minute = minuteOfDay % 60;
  const edtAsUtc = Date.UTC(edt.year, edt.month, edt.day + dayOffset, hour, minute, 0, 0);
  return edtAsUtc - EDT_OFFSET_MINUTES * 60000;
}

const toUnix = (ms) => Math.floor(ms / 1000);

/**
 * Compute the blimp's current status for a given instant.
 * @param {Date} [now] - defaults to the current time.
 * @returns {{
 *   active: boolean,
 *   label: string,
 *   targetUnix: number,        // departure time if active, otherwise next arrival time
 *   windowStartUnix: number,
 *   windowEndUnix: number,
 *   schedule: Array<{ label: string, startUnix: number, endUnix: number, current: boolean }>,
 * }}
 */
export function computeBlimpStatus(now = new Date()) {
  const edt = getEdtNow(now);
  const nowMinutes = edt.minuteOfDay;

  let activeIndex = -1;
  for (let i = 0; i < WINDOWS.length; i++) {
    const start = timeToMinutes(WINDOWS[i].start);
    const end = timeToMinutes(WINDOWS[i].end);
    if (nowMinutes >= start && nowMinutes < end) {
      activeIndex = i;
      break;
    }
  }

  let focusIndex;
  let focusDayOffset;
  let active;

  if (activeIndex >= 0) {
    active = true;
    focusIndex = activeIndex;
    focusDayOffset = 0;
  } else {
    active = false;
    focusIndex = 0;
    focusDayOffset = 1; // wrap to the first window tomorrow if none remain today
    for (let i = 0; i < WINDOWS.length; i++) {
      if (timeToMinutes(WINDOWS[i].start) > nowMinutes) {
        focusIndex = i;
        focusDayOffset = 0;
        break;
      }
    }
  }

  const focus = WINDOWS[focusIndex];
  const focusStartMs = edtTimeToMs(edt, timeToMinutes(focus.start), focusDayOffset);
  const focusEndMs = edtTimeToMs(edt, timeToMinutes(focus.end), focusDayOffset);
  const targetMs = active ? focusEndMs : focusStartMs;

  const schedule = WINDOWS.map((window, i) => ({
    label: window.label,
    startUnix: toUnix(edtTimeToMs(edt, timeToMinutes(window.start), 0)),
    endUnix: toUnix(edtTimeToMs(edt, timeToMinutes(window.end), 0)),
    current: i === focusIndex,
  }));

  return {
    active,
    label: focus.label,
    targetUnix: toUnix(targetMs),
    windowStartUnix: toUnix(focusStartMs),
    windowEndUnix: toUnix(focusEndMs),
    schedule,
  };
}
