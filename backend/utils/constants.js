const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

const ALLOWED_VISIT_TYPES = ['in-person', 'video'];

const STATUS_TRANSITION_ORDER = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
];

const ALL_STATUSES = [...STATUS_TRANSITION_ORDER, 'cancelled'];

/**
 * Compute appointment fee from doctor's consultationFee and visitType.
 * Video visits are 80% of consultationFee rounded to the nearest rupee.
 */
function calculateFee(consultationFee, visitType) {
  if (visitType === 'video') {
    return Math.round(consultationFee * 0.8);
  }
  return consultationFee;
}

/**
 * Parse a date input (e.g. "YYYY-MM-DD" or ISO string) into a Date at midnight UTC.
 * Returns null if the input is not a valid calendar date.
 */
function normalizeToUtcMidnight(dateInput) {
  if (!dateInput) return null;

  if (typeof dateInput === 'string') {
    const trimmed = dateInput.trim();
    const ymdMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (ymdMatch) {
      const year = Number(ymdMatch[1]);
      const month = Number(ymdMatch[2]);
      const day = Number(ymdMatch[3]);
      const utcDate = new Date(Date.UTC(year, month - 1, day));
      if (
        utcDate.getUTCFullYear() === year &&
        utcDate.getUTCMonth() === month - 1 &&
        utcDate.getUTCDate() === day
      ) {
        return utcDate;
      }
      return null;
    }
  }

  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return new Date(
    Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate())
  );
}

module.exports = {
  ALLOWED_TIME_SLOTS,
  ALLOWED_VISIT_TYPES,
  STATUS_TRANSITION_ORDER,
  ALL_STATUSES,
  calculateFee,
  normalizeToUtcMidnight,
};
