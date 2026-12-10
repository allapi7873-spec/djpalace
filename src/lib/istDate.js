/**
 * Single Source of Truth for India / Kolkata (IST, UTC+05:30) Timezone
 * & Calendar-Wise Dynamic Room Pricing Calculations across Frontend & Backend.
 */

export const IST_TIMEZONE = 'Asia/Kolkata';

/**
 * Returns 'YYYY-MM-DD' strictly in Asia/Kolkata (IST) timezone.
 * If passed an already formatted 'YYYY-MM-DD' string, returns it unchanged.
 */
export function getISTDateStr(dateInput = new Date()) {
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())) {
    return dateInput.trim();
  }
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (isNaN(d.getTime())) return '';

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(d);

  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;

  if (!year || !month || !day) return '';
  return `${year}-${month}-${day}`;
}

/**
 * Returns current IST date/time components regardless of server or client OS timezone.
 */
export function getISTNowParts() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const year = Number(parts.find((p) => p.type === 'year')?.value || now.getUTCFullYear());
  const month = Number(parts.find((p) => p.type === 'month')?.value || now.getUTCMonth() + 1);
  const day = Number(parts.find((p) => p.type === 'day')?.value || now.getUTCDate());
  const hour = Number(parts.find((p) => p.type === 'hour')?.value || 0);
  const minute = Number(parts.find((p) => p.type === 'minute')?.value || 0);
  const second = Number(parts.find((p) => p.type === 'second')?.value || 0);

  return {
    year,
    monthIndex: month - 1,
    month,
    day,
    hour,
    minute,
    second,
    dateStr: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
  };
}

/**
 * Pure calendar day arithmetic on 'YYYY-MM-DD' strings (zero timezone drift).
 */
export function addDaysToDateStr(dateStr, days) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d + days));
  const yy = utc.getUTCFullYear();
  const mm = String(utc.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(utc.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

/**
 * Returns array of 'YYYY-MM-DD' night strings from checkInDate up to (not including) checkOutDate in IST.
 */
export function getDatesBetween(checkInInput, checkOutInput) {
  const startStr = getISTDateStr(checkInInput);
  const endStr = getISTDateStr(checkOutInput);
  if (!startStr || !endStr || startStr >= endStr) return [];

  const dates = [];
  let cur = startStr;
  let guard = 0;
  while (cur && cur < endStr && guard < 365) {
    dates.push(cur);
    cur = addDaysToDateStr(cur, 1);
    guard += 1;
  }
  return dates;
}

/**
 * Converts a 'YYYY-MM-DD' calendar date into a Date anchored explicitly in IST (+05:30).
 */
export function parseISTDateForStorage(dateInput, timeStr = '09:00:00') {
  const dateStr = getISTDateStr(dateInput);
  if (!dateStr) return new Date(dateInput);
  return new Date(`${dateStr}T${timeStr}+05:30`);
}

/**
 * Formats any date or 'YYYY-MM-DD' string strictly in Asia/Kolkata (IST).
 */
export function formatISTDate(
  dateInput,
  options = { day: '2-digit', month: 'short', year: 'numeric' }
) {
  if (!dateInput) return '';
  let d;
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())) {
    d = new Date(`${dateInput.trim()}T12:00:00+05:30`);
  } else {
    d = new Date(dateInput);
  }
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { ...options, timeZone: IST_TIMEZONE });
}

/**
 * Formats a timestamp strictly in India/Kolkata time with AM/PM.
 */
export function formatISTDateTime(dateInput) {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: IST_TIMEZONE,
  });
}

/**
 * Calculates exact milliseconds until next 12:00:01 AM IST (Asia/Kolkata).
 */
export function getMsUntilNextISTMidnight() {
  const todayStr = getISTDateStr();
  const tomorrowStr = addDaysToDateStr(todayStr, 1);
  const nextMidnight = new Date(`${tomorrowStr}T00:00:01+05:30`);
  return Math.max(1000, nextMidnight.getTime() - Date.now());
}

/**
 * Sanitizes custom datePrices map: { 'YYYY-MM-DD': { fullPrice, advancePrice } }
 */
export function sanitizeDatePrices(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const clean = {};
  for (const [dateKey, val] of Object.entries(raw)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) continue;
    if (!val || typeof val !== 'object') continue;
    const fp = Number(val.fullPrice);
    const ap = Number(val.advancePrice);
    if (!isNaN(fp) && fp >= 0) {
      clean[dateKey] = {
        fullPrice: fp,
        advancePrice: !isNaN(ap) && ap >= 0 ? ap : Math.round(fp * 0.2),
      };
    }
  }
  return clean;
}

/**
 * Returns effective fullPrice and advancePrice for a room on a specific IST date.
 * Automatically falls back to the room's original base price if no custom date price is set.
 */
export function getRoomPriceForDate(room, dateStr = '') {
  const targetDate = dateStr ? getISTDateStr(dateStr) : getISTDateStr();
  const baseFull = Number(room?.fullPrice || 0);
  const baseAdvance = Number(room?.advancePrice || 0);

  const customEntry =
    room?.datePrices && targetDate && typeof room.datePrices === 'object'
      ? room.datePrices[targetDate]
      : null;

  if (
    customEntry &&
    typeof customEntry === 'object' &&
    customEntry.fullPrice !== undefined &&
    !isNaN(Number(customEntry.fullPrice))
  ) {
    const customFull = Number(customEntry.fullPrice);
    const customAdvance =
      customEntry.advancePrice !== undefined && !isNaN(Number(customEntry.advancePrice))
        ? Number(customEntry.advancePrice)
        : baseAdvance;

    return {
      fullPrice: customFull,
      advancePrice: customAdvance,
      isCustomPrice: customFull !== baseFull || customAdvance !== baseAdvance,
      dateStr: targetDate,
      baseFullPrice: baseFull,
      baseAdvancePrice: baseAdvance,
    };
  }

  return {
    fullPrice: baseFull,
    advancePrice: baseAdvance,
    isCustomPrice: false,
    dateStr: targetDate,
    baseFullPrice: baseFull,
    baseAdvancePrice: baseAdvance,
  };
}

/**
 * Calculates accurate night-by-night stay pricing for a booking range [checkIn, checkOut).
 */
export function calculateStayPricing(room, checkInInput, checkOutInput, totalGuests = 2) {
  const startStr = getISTDateStr(checkInInput) || getISTDateStr();
  const endStr = getISTDateStr(checkOutInput) || addDaysToDateStr(startStr, 1);

  let nightDates = getDatesBetween(startStr, endStr);
  if (nightDates.length === 0) {
    nightDates = [startStr];
  }

  const nights = nightDates.length;
  const nightBreakdown = nightDates.map((dStr) => {
    const p = getRoomPriceForDate(room, dStr);
    return {
      date: dStr,
      fullPrice: p.fullPrice,
      advancePrice: p.advancePrice,
      isCustomPrice: p.isCustomPrice,
    };
  });

  const roomBaseTotal = nightBreakdown.reduce((sum, n) => sum + n.fullPrice, 0);
  const advanceBaseTotal = nightBreakdown.reduce((sum, n) => sum + n.advancePrice, 0);

  const baseGuests = Number(room?.baseGuests) || 2;
  const maxGuestsNum = Number(room?.maxGuests) || 0;
  const hasExtraGuests = maxGuestsNum > baseGuests && Number(room?.extraGuestPrice) > 0;
  const extraGuestPrice = hasExtraGuests ? Number(room.extraGuestPrice) || 0 : 0;
  const extraGuestsCount = hasExtraGuests ? Math.max(0, Number(totalGuests) - baseGuests) : 0;
  const extraGuestTotal = extraGuestsCount * extraGuestPrice * nights;

  const totalFullPrice = roomBaseTotal + extraGuestTotal;
  const totalAdvancePrice = advanceBaseTotal + extraGuestTotal;

  const uniqueRates = new Set(nightBreakdown.map((n) => `${n.fullPrice}-${n.advancePrice}`));
  const hasCustomOrVariedRates =
    uniqueRates.size > 1 || nightBreakdown.some((n) => n.isCustomPrice);

  return {
    nights,
    nightBreakdown,
    roomBaseTotal,
    advanceBaseTotal,
    baseGuests,
    extraGuestsCount,
    extraGuestPrice,
    extraGuestTotal,
    totalFullPrice,
    totalAdvancePrice,
    hasCustomOrVariedRates,
  };
}
